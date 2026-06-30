from fastapi.testclient import TestClient

from app.db.connection import db
from app.main import app


async def _noop_connect():
    return None


async def _noop_disconnect():
    return None


def test_health():
    db.connect = _noop_connect
    db.disconnect = _noop_disconnect

    with TestClient(app) as client:
        response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
