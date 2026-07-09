from app.db.connection import db


async def create_shift(
    employer_user_id: int,
    location_id: int,
    title: str,
    category: str,
    shift_date,
    start_time,
    end_time,
    spots_total: int,
    hourly_rate: int,
    description: str,
    requirements: str | None,
    dress_code: str | None,
    photos: list[str] | None,
    status: str,
):
    query = db.load_query("shifts.sql", "create_shift")
    return await db.fetchrow(
        query,
        employer_user_id,
        location_id,
        title,
        category,
        shift_date,
        start_time,
        end_time,
        spots_total,
        hourly_rate,
        description,
        requirements,
        dress_code,
        photos,
        status,
    )


async def update_shift(
    shift_id: int,
    employer_user_id: int,
    location_id: int,
    title: str,
    category: str,
    shift_date,
    start_time,
    end_time,
    spots_total: int,
    hourly_rate: int,
    description: str,
    requirements: str | None,
    dress_code: str | None,
    photos: list[str] | None,
    status: str,
):
    query = db.load_query("shifts.sql", "update_shift")
    return await db.fetchrow(
        query,
        shift_id,
        employer_user_id,
        location_id,
        title,
        category,
        shift_date,
        start_time,
        end_time,
        spots_total,
        hourly_rate,
        description,
        requirements,
        dress_code,
        photos,
        status,
    )


async def delete_shift(shift_id: int, employer_user_id: int):
    query = db.load_query("shifts.sql", "delete_shift")
    await db.execute(query, shift_id, employer_user_id)


async def get_shift_by_id(shift_id: int):
    query = db.load_query("shifts.sql", "get_shift_by_id")
    return await db.fetchrow(query, shift_id)


async def get_shift_for_employer(shift_id: int, employer_user_id: int):
    query = db.load_query("shifts.sql", "get_shift_for_employer")
    return await db.fetchrow(query, shift_id, employer_user_id)


async def list_employer_shifts(employer_user_id: int):
    query = db.load_query("shifts.sql", "list_employer_shifts")
    return await db.fetch(query, employer_user_id)


async def list_published_shifts():
    query = db.load_query("shifts.sql", "list_published_shifts")
    return await db.fetch(query)