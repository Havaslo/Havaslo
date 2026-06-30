#!/usr/bin/env python3
"""SQL migration runner. State is stored in schema_migrations table only."""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import asyncpg

from app.config.settings import settings

MIGRATIONS_DIR = ROOT / "migrations"

ENSURE_MIGRATIONS_TABLE = """
CREATE TABLE IF NOT EXISTS schema_migrations (
    name TEXT PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT NOW()
);
"""


def _database_url() -> str:
    return settings.database_url


def _forward_migrations() -> list[Path]:
    files = sorted(MIGRATIONS_DIR.glob("*.sql"))
    return [path for path in files if not path.name.endswith(".down.sql")]


def _migration_name(path: Path) -> str:
    return path.stem


def _down_path(name: str) -> Path:
    return MIGRATIONS_DIR / f"{name}.down.sql"


async def _ensure_table(conn: asyncpg.Connection) -> None:
    await conn.execute(ENSURE_MIGRATIONS_TABLE)


async def _get_applied(conn: asyncpg.Connection) -> list[str]:
    await _ensure_table(conn)
    rows = await conn.fetch("SELECT name FROM schema_migrations ORDER BY name ASC")
    return [row["name"] for row in rows]


async def _apply_forward(conn: asyncpg.Connection, path: Path) -> None:
    name = _migration_name(path)
    sql = path.read_text(encoding="utf-8")
    async with conn.transaction():
        await conn.execute(sql)
        await conn.execute(
            "INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT DO NOTHING",
            name,
        )


async def _rollback_one(conn: asyncpg.Connection, name: str) -> None:
    down_path = _down_path(name)
    if not down_path.exists():
        raise FileNotFoundError(f"Missing down migration: {down_path.name}")

    sql = down_path.read_text(encoding="utf-8")
    async with conn.transaction():
        await conn.execute(sql)
        await conn.execute("DELETE FROM schema_migrations WHERE name = $1", name)


async def cmd_up() -> int:
    conn = await asyncpg.connect(_database_url())
    try:
        applied = set(await _get_applied(conn))
        pending = [path for path in _forward_migrations() if _migration_name(path) not in applied]
        if not pending:
            print("No pending migrations.")
            return 0
        for path in pending:
            print(f"Applying {_migration_name(path)}...")
            await _apply_forward(conn, path)
            print(f"Applied {_migration_name(path)}")
        return 0
    finally:
        await conn.close()


async def cmd_status(json_output: bool) -> int:
    conn = await asyncpg.connect(_database_url())
    try:
        applied = await _get_applied(conn)
        all_names = [_migration_name(path) for path in _forward_migrations()]
        pending = [name for name in all_names if name not in applied]

        if json_output:
            print(json.dumps({"engine": "vite-react-fastapi", "applied": applied}))
            return 0

        print("Applied migrations:")
        for name in applied:
            print(f"  {name}")
        print("Pending migrations:")
        for name in pending:
            print(f"  {name}")
        return 0
    finally:
        await conn.close()


async def cmd_rollback(step: int | None, to_name: str | None) -> int:
    conn = await asyncpg.connect(_database_url())
    try:
        applied = await _get_applied(conn)
        if not applied:
            print("No migrations to roll back.")
            return 0

        if to_name is not None:
            if to_name not in applied:
                print(f"Migration {to_name} is not applied.", file=sys.stderr)
                return 1
            target_index = applied.index(to_name)
            to_remove = applied[target_index + 1 :]
        elif step is not None:
            to_remove = applied[-step:]
        else:
            to_remove = applied[-1:]

        for name in reversed(to_remove):
            print(f"Rolling back {name}...")
            await _rollback_one(conn, name)
            print(f"Rolled back {name}")
        return 0
    finally:
        await conn.close()


def main() -> int:
    parser = argparse.ArgumentParser(description="Vite React FastAPI SQL migration runner")
    sub = parser.add_subparsers(dest="command")

    sub.add_parser("up", help="Apply pending migrations")

    status_parser = sub.add_parser("status", help="Show migration status")
    status_parser.add_argument("--json", action="store_true", dest="json_output")

    rollback_parser = sub.add_parser("rollback", help="Roll back migrations")
    rollback_group = rollback_parser.add_mutually_exclusive_group(required=True)
    rollback_group.add_argument("--step", type=int, help="Number of migrations to roll back")
    rollback_group.add_argument("--to", dest="to_name", help="Roll back until this migration remains applied")

    args = parser.parse_args()

    if args.command in (None, "up"):
        return asyncio.run(cmd_up())
    if args.command == "status":
        return asyncio.run(cmd_status(args.json_output))
    if args.command == "rollback":
        return asyncio.run(cmd_rollback(args.step, args.to_name))

    parser.print_help()
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
