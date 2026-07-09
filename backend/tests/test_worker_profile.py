from datetime import date

from httpx import ASGITransport, AsyncClient

from app.main import app


class FakeWorkerDb:
    def __init__(self) -> None:
        self.profile = {
            "user_id": 7,
            "phone": "79991234567",
            "first_name": "Анна",
            "last_name": "Иванова",
            "middle_name": "Сергеевна",
            "birth_date": date(1999, 4, 16),
            "city": "Москва",
            "bio": "Люблю короткие смены рядом с домом.",
            "avatar_url": "https://example.com/avatar.png",
            "created_at": "2025-01-10T09:00:00",
            "updated_at": "2025-01-10T09:00:00",
        }

    async def connect(self) -> None:
        return None

    async def disconnect(self) -> None:
        return None

    def load_query(self, filename: str, query_name: str) -> str:
        return f"{filename}:{query_name}"

    async def fetchrow(self, query: str, *args: object):
        if query == "worker_profile.sql:get_worker_profile":
            user_id = int(args[0])
            return self.profile if self.profile["user_id"] == user_id else None

        if query == "worker_profile.sql:upsert_worker_profile":
            user_id, first_name, last_name, middle_name, birth_date, city, bio, avatar_url = args
            self.profile = {
                **self.profile,
                "user_id": int(user_id),
                "first_name": str(first_name),
                "last_name": str(last_name),
                "middle_name": str(middle_name) if middle_name is not None else None,
                "birth_date": birth_date,
                "city": str(city) if city is not None else None,
                "bio": str(bio) if bio is not None else None,
                "avatar_url": str(avatar_url) if avatar_url is not None else None,
                "updated_at": "2025-02-14T10:30:00",
            }
            return self.profile

        raise AssertionError(f"Unexpected fetchrow query: {query}")


async def test_get_worker_profile_returns_personal_info(monkeypatch):
    fake_db = FakeWorkerDb()
    monkeypatch.setattr("app.db.connection.db", fake_db)
    monkeypatch.setattr("app.repositories.worker_profile_repository.db", fake_db)
    monkeypatch.setattr("app.main.db", fake_db)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        response = await client.get("/api/worker/profile/7")

    assert response.status_code == 200
    body = response.json()
    assert body["first_name"] == "Анна"
    assert body["avatar_url"] == "https://example.com/avatar.png"
    assert body["city"] == "Москва"


async def test_update_worker_profile_changes_editable_fields(monkeypatch):
    fake_db = FakeWorkerDb()
    monkeypatch.setattr("app.db.connection.db", fake_db)
    monkeypatch.setattr("app.repositories.worker_profile_repository.db", fake_db)
    monkeypatch.setattr("app.main.db", fake_db)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        response = await client.put(
            "/api/worker/profile/7",
            json={
                "first_name": "Анна-Мария",
                "last_name": "Иванова",
                "middle_name": None,
                "birth_date": "1999-04-16",
                "city": "Санкт-Петербург",
                "bio": "Готова к сменам в центре города.",
                "avatar_url": "/uploads/avatar-worker.png",
            },
        )

    assert response.status_code == 200
    body = response.json()
    assert body["first_name"] == "Анна-Мария"
    assert body["middle_name"] is None
    assert body["city"] == "Санкт-Петербург"
    assert body["avatar_url"] == "/uploads/avatar-worker.png"


async def test_update_worker_profile_drops_unsupported_avatar_url(monkeypatch):
    fake_db = FakeWorkerDb()
    monkeypatch.setattr("app.db.connection.db", fake_db)
    monkeypatch.setattr("app.repositories.worker_profile_repository.db", fake_db)
    monkeypatch.setattr("app.main.db", fake_db)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        response = await client.put(
            "/api/worker/profile/7",
            json={
                "first_name": "Анна",
                "last_name": "Иванова",
                "middle_name": "Сергеевна",
                "birth_date": "1999-04-16",
                "city": "Москва",
                "bio": "Люблю короткие смены рядом с домом.",
                "avatar_url": "javascript:alert('xss')",
            },
        )

    assert response.status_code == 200
    body = response.json()
    assert body["avatar_url"] is None