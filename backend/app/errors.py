"""Uniform error format for the whole API: {"error": "...", "field": "amount" | null}."""

import logging

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger("cashflow")


def error_response(status_code: int, message: str, field: str | None = None, headers=None):
    return JSONResponse(
        status_code=status_code,
        content={"error": message, "field": field},
        headers=headers,
    )


def _friendly_message(err: dict) -> str:
    """Short, readable text for one Pydantic error."""
    msg = err["msg"]
    if msg.startswith("Value error, "):
        msg = msg[len("Value error, "):]
    if err["type"] == "missing":
        msg = "This field is required"
    elif err["loc"] and err["loc"][-1] == "email":
        msg = "Enter a valid email address"
    return msg


async def validation_error_handler(request: Request, exc: RequestValidationError):
    """Invalid input -> 400 with the first problem only."""
    first = exc.errors()[0]

    # ("body", "amount") -> "amount"
    loc = [part for part in first["loc"] if part not in ("body", "query", "path")]
    field = str(loc[-1]) if loc else None

    message = _friendly_message(first)
    if field:
        message = f"{field}: {message}"
    return error_response(status.HTTP_400_BAD_REQUEST, message, field)


async def http_error_handler(request: Request, exc: StarletteHTTPException):
    return error_response(exc.status_code, str(exc.detail), headers=exc.headers)


async def unexpected_error_handler(request: Request, exc: Exception):
    """Any crash -> clean 500, details only in the server log."""
    logger.exception("Unexpected error on %s %s", request.method, request.url.path)
    return error_response(
        status.HTTP_500_INTERNAL_SERVER_ERROR, "Something went wrong on the server."
    )


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(RequestValidationError, validation_error_handler)
    app.add_exception_handler(StarletteHTTPException, http_error_handler)
    app.add_exception_handler(Exception, unexpected_error_handler)
