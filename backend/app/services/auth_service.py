from app.repositories.auth_repository import insert_user_role, list_user_roles, upsert_user_by_phone
from app.repositories.employer_profile_repository import ensure_employer_profile
from app.repositories.worker_profile_repository import ensure_worker_profile, get_worker_profile
from app.schemas.auth_schema import LoginRequest, LoginResponse, UserResponse


async def login_with_phone(data: LoginRequest) -> LoginResponse:
    user_row = await upsert_user_by_phone(data.phone)
    await insert_user_role(user_row["id"], data.role)
    requires_profile_setup = False

    if data.role == "employer":
        await ensure_employer_profile(user_row["id"])
    if data.role == "worker":
        await ensure_worker_profile(user_row["id"])
        worker_profile = await get_worker_profile(user_row["id"])
        requires_profile_setup = worker_profile is None or not worker_profile["first_name"].strip() or not worker_profile["last_name"].strip() or worker_profile["birth_date"] is None or not worker_profile["avatar_url"]

    role_rows = await list_user_roles(user_row["id"])
    roles = [row["role"] for row in role_rows]

    return LoginResponse(
        user=UserResponse(
            id=user_row["id"],
            phone=user_row["phone"],
            roles=roles,
            created_at=user_row["created_at"],
            updated_at=user_row["updated_at"],
        ),
        active_role=data.role,
        requires_profile_setup=requires_profile_setup,
    )