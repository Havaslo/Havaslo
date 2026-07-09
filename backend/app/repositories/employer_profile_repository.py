from app.db.connection import db


async def get_employer_profile(user_id: int):
    query = db.load_query("employer_profile.sql", "get_employer_profile")
    return await db.fetchrow(query, user_id)


async def ensure_employer_profile(user_id: int):
    query = db.load_query("employer_profile.sql", "ensure_employer_profile")
    return await db.fetchrow(query, user_id)


async def upsert_employer_profile(
    user_id: int,
    company_name: str,
    inn: str,
    description: str | None,
    logo_url: str | None,
    header_url: str | None,
    photos: list[str] | None,
):
    query = db.load_query("employer_profile.sql", "upsert_employer_profile")
    return await db.fetchrow(query, user_id, company_name, inn, description, logo_url, header_url, photos)


async def list_employer_locations(user_id: int):
    query = db.load_query("employer_profile.sql", "list_employer_locations")
    return await db.fetch(query, user_id)


async def create_employer_location(
    user_id: int,
    name: str,
    address: str,
    latitude: float,
    longitude: float,
):
    query = db.load_query("employer_profile.sql", "create_employer_location")
    return await db.fetchrow(query, user_id, name, address, latitude, longitude)


async def update_employer_location(
    location_id: int,
    user_id: int,
    name: str,
    address: str,
    latitude: float,
    longitude: float,
):
    query = db.load_query("employer_profile.sql", "update_employer_location")
    return await db.fetchrow(query, location_id, name, address, latitude, longitude, user_id)


async def get_employer_location(location_id: int, user_id: int):
    query = db.load_query("employer_profile.sql", "get_employer_location")
    return await db.fetchrow(query, location_id, user_id)