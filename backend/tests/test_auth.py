from httpx import ASGITransport, AsyncClient
import pytest

from app.main import app


class FakeDb:
    def __init__(self) -> None:
        self.users_by_phone: dict[str, dict] = {}
        self.user_roles: dict[int, set[str]] = {}
        self.worker_profiles: dict[int, dict] = {}
        self.next_user_id = 1

    async def connect(self) -> None:
        return None

    async def disconnect(self) -> None:
        return None

    def load_query(self, filename: str, query_name: str) -> str:
        return f"{filename}:{query_name}"

    async def fetchrow(self, query: str, *args: object):
        if query == "auth.sql:upsert_user_by_phone":
            phone = str(args[0])
            existing = self.users_by_phone.get(phone)
            if existing is not None:
                return existing

            user = {
                "id": self.next_user_id,
                "phone": phone,
                "created_at": "2024-01-01T00:00:00",
                "updated_at": "2024-01-01T00:00:00",
            }
            self.users_by_phone[phone] = user
            self.user_roles[user["id"]] = set()
            self.next_user_id += 1
            return user

        if query == "employer_profile.sql:ensure_employer_profile":
            user_id = int(args[0])
            return {"user_id": user_id}

        if query == "worker_profile.sql:ensure_worker_profile":
            user_id = int(args[0])
            profile = self.worker_profiles.get(user_id)
            if profile is None:
                profile = {
                    "user_id": user_id,
                    "phone": self._phone_by_user_id(user_id),
                    "first_name": "",
                    "last_name": "",
                    "middle_name": None,
                    "birth_date": None,
                    "city": None,
                    "bio": None,
                    "avatar_url": None,
                    "created_at": "2024-01-01T00:00:00",
                    "updated_at": "2024-01-01T00:00:00",
                }
                self.worker_profiles[user_id] = profile
            return profile

        if query == "worker_profile.sql:get_worker_profile":
            user_id = int(args[0])
            return self.worker_profiles.get(user_id)

        raise AssertionError(f"Unexpected fetchrow query: {query}")

    def _phone_by_user_id(self, user_id: int) -> str:
        for user in self.users_by_phone.values():
            if user["id"] == user_id:
                return user["phone"]
        return ""

    async def fetch(self, query: str, *args: object):
        if query == "auth.sql:list_user_roles":
            user_id = int(args[0])
            return [{"role": role} for role in sorted(self.user_roles.get(user_id, set()))]

        raise AssertionError(f"Unexpected fetch query: {query}")

    async def execute(self, query: str, *args: object) -> str:
        if query == "auth.sql:insert_user_role":
            user_id = int(args[0])
            role = str(args[1])
            self.user_roles.setdefault(user_id, set()).add(role)
            return "INSERT 0 1"

        raise AssertionError(f"Unexpected execute query: {query}")


async def test_login_creates_user_and_role(monkeypatch):
    fake_db = FakeDb()
    monkeypatch.setattr("app.db.connection.db", fake_db)
    monkeypatch.setattr("app.repositories.auth_repository.db", fake_db)
    monkeypatch.setattr("app.repositories.employer_profile_repository.db", fake_db)
    monkeypatch.setattr("app.repositories.worker_profile_repository.db", fake_db)
    monkeypatch.setattr("app.main.db", fake_db)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        response = await client.post(
            "/api/auth/login",
            json={"phone": "+7 (999) 000-11-22", "role": "worker"},
        )

    assert response.status_code == 200
    body = response.json()
    assert body["active_role"] == "worker"
    assert body["user"]["phone"] == "79990001122"
    assert body["user"]["roles"] == ["worker"]
    assert body["requires_profile_setup"] is True


async def test_login_adds_second_role_to_existing_phone(monkeypatch):
    fake_db = FakeDb()
    fake_db.users_by_phone["79990001122"] = {
        "id": 1,
        "phone": "79990001122",
        "created_at": "2024-01-01T00:00:00",
        "updated_at": "2024-01-01T00:00:00",
    }
    fake_db.user_roles[1] = {"worker"}
    fake_db.next_user_id = 2

    monkeypatch.setattr("app.db.connection.db", fake_db)
    monkeypatch.setattr("app.repositories.auth_repository.db", fake_db)
    monkeypatch.setattr("app.repositories.employer_profile_repository.db", fake_db)
    monkeypatch.setattr("app.repositories.worker_profile_repository.db", fake_db)
    monkeypatch.setattr("app.main.db", fake_db)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        response = await client.post(
            "/api/auth/login",
            json={"phone": "+7 (999) 000-11-22", "role": "employer"},
        )

    assert response.status_code == 200
    body = response.json()
    assert body["user"]["id"] == 1
    assert body["user"]["roles"] == ["employer", "worker"]
    assert body["active_role"] == "employer"
    assert body["requires_profile_setup"] is False


async def test_login_worker_without_missing_fields_skips_profile_setup(monkeypatch):
    fake_db = FakeDb()
    fake_db.users_by_phone["79990001122"] = {
        "id": 1,
        "phone": "79990001122",
        "created_at": "2024-01-01T00:00:00",
        "updated_at": "2024-01-01T00:00:00",
    }
    fake_db.user_roles[1] = {"worker"}
    fake_db.worker_profiles[1] = {
        "user_id": 1,
        "phone": "79990001122",
        "first_name": "Анна",
        "last_name": "Иванова",
        "middle_name": None,
        "birth_date": "1999-04-16",
        "city": None,
        "bio": None,
        "avatar_url": "/uploads/worker-avatar.jpg",
        "created_at": "2024-01-01T00:00:00",
        "updated_at": "2024-01-01T00:00:00",
    }
    fake_db.next_user_id = 2

    monkeypatch.setattr("app.db.connection.db", fake_db)
    monkeypatch.setattr("app.repositories.auth_repository.db", fake_db)
    monkeypatch.setattr("app.repositories.employer_profile_repository.db", fake_db)
    monkeypatch.setattr("app.repositories.worker_profile_repository.db", fake_db)
    monkeypatch.setattr("app.main.db", fake_db)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        response = await client.post(
            "/api/auth/login",
            json={"phone": "+7 (999) 000-11-22", "role": "worker"},
        )

    assert response.status_code == 200
    assert response.json()["requires_profile_setup"] is False


@pytest.mark.asyncio
async def test_login_returns_service_unavailable_when_database_is_not_ready(monkeypatch):
    from app.db.connection import db

    monkeypatch.setattr(db, "pool", None)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        response = await client.post(
            "/api/auth/login",
            json={"phone": "+7 (999) 000-11-22", "role": "worker"},
        )

    assert response.status_code == 503
    assert response.json() == {"detail": "Authentication service is temporarily unavailable"}