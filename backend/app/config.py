"""App settings, read from backend/.env (never committed)."""

import os

from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

# Signs the JWTs: must be long, random and private
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "60"))

# httpOnly cookie that carries the token for the React app
AUTH_COOKIE_NAME = "cashflow_token"

# HTTPS-only cookie; set COOKIE_SECURE=true in production
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"

# Frontend origins allowed by CORS (comma-separated)
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]
