from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.api.health import router as health_router
from app.config.logging import setup_logging
from app.config.settings import settings
from app.db.connection import db

ROOT_DIR = Path(__file__).resolve().parents[2]
DIST_DIR = ROOT_DIR / "frontend" / "dist"
ASSETS_DIR = DIST_DIR / "assets"


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()
    await db.connect()
    yield
    await db.disconnect()


app = FastAPI(title=settings.app_name, lifespan=lifespan)
app.include_router(health_router)
app.include_router(health_router, prefix="/api")

if ASSETS_DIR.exists():
    app.mount("/assets", StaticFiles(directory=str(ASSETS_DIR)), name="assets")

if DIST_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(DIST_DIR)), name="static")


@app.get("/api/demo")
async def demo():
    return {
        "message": "FastAPI is ready",
        "projectUuid": settings.project_uuid,
    }


@app.get("/{full_path:path}", include_in_schema=False)
async def spa_fallback(full_path: str):
    requested_path = DIST_DIR / full_path

    if full_path and requested_path.exists() and requested_path.is_file():
        return FileResponse(requested_path)

    if full_path.startswith(("assets/", "static/")):
        raise HTTPException(status_code=404, detail="Static asset not found")

    index_path = DIST_DIR / "index.html"
    if index_path.exists():
        return FileResponse(index_path)
    return {
        "status": "ok",
        "detail": "React app is not built yet. Run npm run build.",
    }
