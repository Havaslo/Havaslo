from datetime import date

from app.db.connection import db


async def get_worker_profile(user_id: int):
    query = db.load_query("worker_profile.sql", "get_worker_profile")
    return await db.fetchrow(query, user_id)


async def ensure_worker_profile(user_id: int):
    query = db.load_query("worker_profile.sql", "ensure_worker_profile")
    return await db.fetchrow(query, user_id)


async def upsert_worker_profile(
    user_id: int,
    first_name: str,
    last_name: str,
    middle_name: str | None,
    birth_date: date | None,
    city: str | None,
    bio: str | None,
    avatar_url: str | None,
):
    query = db.load_query("worker_profile.sql", "upsert_worker_profile")
    return await db.fetchrow(query, user_id, first_name, last_name, middle_name, birth_date, city, bio, avatar_url)