from app.db.connection import db


async def upsert_user_by_phone(phone: str):
    query = db.load_query("auth.sql", "upsert_user_by_phone")
    return await db.fetchrow(query, phone)


async def insert_user_role(user_id: int, role: str) -> None:
    query = db.load_query("auth.sql", "insert_user_role")
    await db.execute(query, user_id, role)


async def list_user_roles(user_id: int):
    query = db.load_query("auth.sql", "list_user_roles")
    return await db.fetch(query, user_id)