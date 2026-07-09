from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.api.health import router as health_router
from app.api.maps import router as maps_router
from app.api.address_suggestions import router as address_suggestions_router
from app.api.taxpayer_status import router as taxpayer_status_router
from app.api.auth import router as auth_router
from app.api.employer_profile import router as employer_profile_router
from app.api.shifts import router as shifts_router
from app.api.shift_applications import router as shift_applications_router
from app.api.uploads import router as uploads_router
from app.api.worker_profile import router as worker_profile_router
from app.config.logging import setup_logging
from app.config.settings import settings
from app.db.connection import db

ROOT_DIR = Path(__file__).resolve().parents[2]
DIST_DIR = ROOT_DIR / "frontend" / "dist"
ASSETS_DIR = DIST_DIR / "assets"
UPLOADS_DIR = ROOT_DIR / "data" / "uploads"
SPA_INDEX_PATH = DIST_DIR / "index.html"

SPA_PREVIEW_ROUTES = [
    "/",
    "/role-selection",
    "/auth",
    "/worker/home",
    "/worker/map",
    "/worker/catalog",
    "/worker/my-shifts",
    "/worker/profile",
    "/worker/gamification",
    "/worker/notifications",
    "/employer/dashboard",
    "/employer/create-shift",
    "/employer/manage-shifts",
    "/employer/analytics",
    "/employer/profile",
    "/admin",
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()
    await db.connect()
    yield
    await db.disconnect()


app = FastAPI(title=settings.app_name, lifespan=lifespan)


def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema

    from fastapi.openapi.utils import get_openapi

    openapi_schema = get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        routes=app.routes,
    )
    app.openapi_schema = openapi_schema
    return app.openapi_schema


app.openapi = custom_openapi
app.include_router(health_router)
app.include_router(health_router, prefix="/api")
app.include_router(auth_router)
app.include_router(maps_router)
app.include_router(address_suggestions_router)
app.include_router(taxpayer_status_router)
app.include_router(employer_profile_router)
app.include_router(shifts_router)
app.include_router(shift_applications_router)
app.include_router(uploads_router)
app.include_router(worker_profile_router)


def serve_spa_index() -> FileResponse:
    if SPA_INDEX_PATH.exists():
        response = FileResponse(SPA_INDEX_PATH)
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
        return response
    raise HTTPException(status_code=404, detail="React app is not built yet. Run npm run build.")

if ASSETS_DIR.exists():
    app.mount("/assets", StaticFiles(directory=str(ASSETS_DIR)), name="assets")

UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

if DIST_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(DIST_DIR)), name="static")


@app.get("/api/demo")
async def demo():
    return {
        "message": "FastAPI is ready",
        "projectUuid": settings.project_uuid,
    }


for route_path in SPA_PREVIEW_ROUTES:
    app.add_api_route(
        route_path,
        lambda: serve_spa_index(),
        methods=["GET"],
        include_in_schema=False,
    )


@app.get("/{full_path:path}", include_in_schema=False)
async def spa_fallback(full_path: str):
    requested_path = DIST_DIR / full_path

    if full_path and requested_path.exists() and requested_path.is_file():
        return FileResponse(requested_path)

    if full_path.startswith(("assets/", "static/")):
        raise HTTPException(status_code=404, detail="Static asset not found")

    return serve_spa_index()
