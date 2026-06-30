from __future__ import annotations

from pathlib import Path

import asyncpg

from app.config.settings import settings

QUERIES_DIR = Path(__file__).resolve().parent / "queries"


class Database:
    def __init__(self) -> None:
        self.pool: asyncpg.Pool | None = None

    async def connect(self) -> None:
        if self.pool is not None:
            return
        self.pool = await asyncpg.create_pool(settings.database_url, min_size=1, max_size=10)

    async def disconnect(self) -> None:
        if self.pool is not None:
            await self.pool.close()
            self.pool = None

    def _pool(self) -> asyncpg.Pool:
        if self.pool is None:
            raise RuntimeError("Database pool is not connected")
        return self.pool

    async def fetchrow(self, query: str, *args: object):
        async with self._pool().acquire() as conn:
            return await conn.fetchrow(query, *args)

    async def fetch(self, query: str, *args: object):
        async with self._pool().acquire() as conn:
            return await conn.fetch(query, *args)

    async def execute(self, query: str, *args: object) -> str:
        async with self._pool().acquire() as conn:
            return await conn.execute(query, *args)

    def load_query(self, filename: str, query_name: str) -> str:
        text = (QUERIES_DIR / filename).read_text(encoding="utf-8")
        marker = f"-- name: {query_name}"
        if marker not in text:
            raise ValueError(f"Query {query_name!r} not found in {filename}")
        block = text.split(marker, 1)[1]
        lines: list[str] = []
        for line in block.splitlines():
            if line.startswith("-- name:"):
                break
            lines.append(line)
        query = "\n".join(lines).strip()
        if not query:
            raise ValueError(f"Query {query_name!r} is empty in {filename}")
        return query


db = Database()
