"""FastAPI application entry point."""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .examples import EXAMPLES
from .model_service import service
from .schemas import (
    ExamplesResponse,
    HealthResponse,
    PredictRequest,
    PredictResponse,
)

DIST_DIR = Path(__file__).resolve().parents[2] / "frontend" / "dist"

# Vite dev server. Add production origins here if you ever deploy.
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    service.load()
    yield


app = FastAPI(
    title="Roman Urdu Sentiment API",
    version="0.1.0",
    description="Sentiment classification for Roman Urdu text.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", response_model=HealthResponse, tags=["meta"])
def health() -> HealthResponse:
    loaded = service.is_loaded
    return HealthResponse(
        status="ok" if loaded else "degraded",
        model_loaded=loaded,
        device=service.device,
    )


@app.post("/api/predict", response_model=PredictResponse, tags=["sentiment"])
def predict(payload: PredictRequest) -> PredictResponse:
    if not payload.text.strip():
        raise HTTPException(status_code=422, detail="Text cannot be empty.")
    try:
        return service.predict(payload.text)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.get("/api/examples", response_model=ExamplesResponse, tags=["sentiment"])
def examples() -> ExamplesResponse:
    return ExamplesResponse(examples=EXAMPLES)


# Serve the built frontend if it exists, so `npm run build` + one server
# process is enough to run the whole thing. In dev, Vite serves the UI
# itself and proxies /api here instead.
if DIST_DIR.is_dir():
    app.mount(
        "/assets",
        StaticFiles(directory=DIST_DIR / "assets"),
        name="assets",
    )

    @app.get("/", include_in_schema=False)
    def index() -> FileResponse:
        return FileResponse(DIST_DIR / "index.html")

    @app.get("/{full_path:path}", include_in_schema=False)
    def spa_fallback(full_path: str) -> FileResponse:
        return FileResponse(DIST_DIR / "index.html")
