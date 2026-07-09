from httpx import ASGITransport, AsyncClient

from app.main import app


class FakeEmployerDb:
    def __init__(self) -> None:
        self.profile = {
            "user_id": 1,
            "phone": "79990001122",
            "company_name": "Coffee Lab",
            "inn": "7701234567",
            "description": "Сеть кофеен с быстрым выходом на смены.",
            "logo_url": "https://example.com/logo.png",
            "header_url": "https://example.com/header.png",
            "photos": [],
            "rating": 4.8,
            "reviews_count": 247,
            "shifts_published_count": 58,
            "joined_at": "2025-01-10T09:00:00",
            "created_at": "2025-01-10T09:00:00",
            "updated_at": "2025-01-10T09:00:00",
        }
        self.locations = [
            {
                "id": 1,
                "employer_user_id": 1,
                "name": "Coffee Lab Тверская",
                "address": "ул. Тверская, 12",
                "latitude": 55.7654,
                "longitude": 37.6058,
                "created_at": "2025-01-10T09:00:00",
                "updated_at": "2025-01-10T09:00:00",
            }
        ]
        self.next_location_id = 2

    async def connect(self) -> None:
        return None

    async def disconnect(self) -> None:
        return None

    def load_query(self, filename: str, query_name: str) -> str:
        return f"{filename}:{query_name}"

    async def fetchrow(self, query: str, *args: object):
        if query == "employer_profile.sql:get_employer_profile":
            user_id = int(args[0])
            return self.profile if self.profile["user_id"] == user_id else None

        if query == "employer_profile.sql:upsert_employer_profile":
            (
                user_id,
                company_name,
                inn,
                description,
                logo_url,
                header_url,
                photos,
            ) = args
            self.profile = {
                **self.profile,
                "user_id": int(user_id),
                "company_name": str(company_name),
                "inn": str(inn),
                "description": str(description) if description is not None else None,
                "logo_url": str(logo_url) if logo_url is not None else None,
                "header_url": str(header_url) if header_url is not None else None,
                "photos": list(photos) if photos is not None else [],
                "updated_at": "2025-02-01T12:00:00",
            }
            return self.profile

        if query == "employer_profile.sql:create_employer_location":
            user_id, name, address, latitude, longitude = args
            row = {
                "id": self.next_location_id,
                "employer_user_id": int(user_id),
                "name": str(name),
                "address": str(address),
                "latitude": float(latitude),
                "longitude": float(longitude),
                "created_at": "2025-02-01T12:00:00",
                "updated_at": "2025-02-01T12:00:00",
            }
            self.locations.append(row)
            self.next_location_id += 1
            return row

        if query == "employer_profile.sql:get_employer_location":
            location_id, user_id = args
            for location in self.locations:
                if location["id"] == int(location_id) and location["employer_user_id"] == int(user_id):
                    return location
            return None

        if query == "employer_profile.sql:update_employer_location":
            location_id, name, address, latitude, longitude, user_id = args
            for index, location in enumerate(self.locations):
                if location["id"] == int(location_id) and location["employer_user_id"] == int(user_id):
                    updated = {
                        **location,
                        "name": str(name),
                        "address": str(address),
                        "latitude": float(latitude),
                        "longitude": float(longitude),
                        "updated_at": "2025-02-10T18:30:00",
                    }
                    self.locations[index] = updated
                    return updated
            return None

        raise AssertionError(f"Unexpected fetchrow query: {query}")

    async def fetch(self, query: str, *args: object):
        if query == "employer_profile.sql:list_employer_locations":
            user_id = int(args[0])
            return [location for location in self.locations if location["employer_user_id"] == user_id]

        raise AssertionError(f"Unexpected fetch query: {query}")


async def test_get_employer_profile_returns_company_data(monkeypatch):
    fake_db = FakeEmployerDb()
    monkeypatch.setattr("app.db.connection.db", fake_db)
    monkeypatch.setattr("app.repositories.employer_profile_repository.db", fake_db)
    monkeypatch.setattr("app.main.db", fake_db)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        response = await client.get("/api/employer/profile/1")

    assert response.status_code == 200
    body = response.json()
    assert body["company_name"] == "Coffee Lab"
    assert body["reviews_count"] == 247
    assert body["photos"] == []
    assert len(body["locations"]) == 1


async def test_update_employer_profile_changes_editable_fields_only(monkeypatch):
    fake_db = FakeEmployerDb()
    monkeypatch.setattr("app.db.connection.db", fake_db)
    monkeypatch.setattr("app.repositories.employer_profile_repository.db", fake_db)
    monkeypatch.setattr("app.main.db", fake_db)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        response = await client.put(
            "/api/employer/profile/1",
            json={
                "company_name": "Coffee Lab Pro",
                "inn": "7701234567",
                "description": "Новая сеть кофеен",
                "logo_url": "https://example.com/new-logo.png",
                "header_url": "https://example.com/new-header.png",
            },
        )

    assert response.status_code == 200
    body = response.json()
    assert body["company_name"] == "Coffee Lab Pro"
    assert body["shifts_published_count"] == 58
    assert body["joined_at"] == "2025-01-10T09:00:00"


async def test_create_employer_location_adds_new_point(monkeypatch):
    fake_db = FakeEmployerDb()
    monkeypatch.setattr("app.db.connection.db", fake_db)
    monkeypatch.setattr("app.repositories.employer_profile_repository.db", fake_db)
    monkeypatch.setattr("app.main.db", fake_db)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        response = await client.post(
            "/api/employer/profile/1/locations",
            json={
                "name": "Coffee Lab Патриаршие",
                "address": "Малая Бронная, 20",
                "latitude": 55.7632,
                "longitude": 37.5931,
            },
        )

    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "Coffee Lab Патриаршие"
    assert body["longitude"] == 37.5931