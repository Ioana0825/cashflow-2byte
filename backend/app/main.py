"""CashFlow API entry point. Run from backend/: uvicorn app.main:app --reload"""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (registers the tables on Base)
from app.config import CORS_ORIGINS
from app.database import Base, engine
from app.errors import register_error_handlers
from app.routers import auth, summary, transactions

# Creates missing tables only (no migrations)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="CashFlow API")

register_error_handlers(app)

# Only needed if the frontend calls the API from another origin (dev uses the Vite proxy)
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    """Add browser security headers to every response."""
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    # Never cache financial data
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response

app.include_router(auth.router)
app.include_router(transactions.router)
app.include_router(summary.router)


@app.get("/api/health")
def health():
    """Liveness check."""
    return {"status": "ok"}
