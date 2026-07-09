from app.db.connection import db


async def create_shift_application(shift_id: int, worker_user_id: int):
    query = db.load_query("shifts.sql", "create_shift_application")
    return await db.fetchrow(query, shift_id, worker_user_id)


async def list_shift_applications_for_employer(shift_id: int, employer_user_id: int):
    query = db.load_query("shifts.sql", "list_shift_applications_for_employer")
    return await db.fetch(query, shift_id, employer_user_id)


async def confirm_shift_application(shift_id: int, worker_user_id: int, employer_user_id: int):
    query = db.load_query("shifts.sql", "confirm_shift_application")
    return await db.fetchrow(query, shift_id, worker_user_id, employer_user_id)


async def list_confirmed_shift_applications_for_employer(shift_id: int, employer_user_id: int):
    query = db.load_query("shifts.sql", "list_confirmed_shift_applications_for_employer")
    return await db.fetch(query, shift_id, employer_user_id)


async def list_recent_shift_applications_for_employer(employer_user_id: int, limit: int):
    query = db.load_query("shifts.sql", "list_recent_shift_applications_for_employer")
    return await db.fetch(query, employer_user_id, limit)


async def get_shift_application_for_worker(shift_id: int, worker_user_id: int):
    query = db.load_query("shifts.sql", "get_shift_application_for_worker")
    return await db.fetchrow(query, shift_id, worker_user_id)