"""Login brute-force protection: too many failed logins -> 429 for a while.

Counters are in memory (reset on restart).
"""

import time
from collections import defaultdict, deque
from threading import Lock

from fastapi import HTTPException, Request, status

WINDOW_SECONDS = 15 * 60
MAX_FAILS_PER_ACCOUNT = 5  # per email + IP
MAX_FAILS_PER_IP = 20  # per IP, any email

# key -> timestamps of recent failures
_failures: dict[str, deque] = defaultdict(deque)
_lock = Lock()  # routes run in several threads


def _keys(request: Request, email: str) -> tuple[str, str]:
    ip = request.client.host if request.client else "unknown"
    return f"account:{ip}:{email.lower()}", f"ip:{ip}"


def _recent(key: str, now: float) -> deque:
    """Failures still inside the window."""
    attempts = _failures[key]
    while attempts and attempts[0] <= now - WINDOW_SECONDS:
        attempts.popleft()
    return attempts


def check_login_allowed(request: Request, email: str) -> None:
    """Raise 429 if this account or IP failed too often."""
    account_key, ip_key = _keys(request, email)
    now = time.time()
    with _lock:
        account = _recent(account_key, now)
        ip = _recent(ip_key, now)
        blocked = None
        if len(account) >= MAX_FAILS_PER_ACCOUNT:
            blocked = account
        elif len(ip) >= MAX_FAILS_PER_IP:
            blocked = ip
        if blocked is None:
            return
        # Unblocked when the oldest failure leaves the window
        retry_after = int(blocked[0] + WINDOW_SECONDS - now) + 1

    minutes = max(1, round(retry_after / 60))
    raise HTTPException(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        detail=f"Too many failed login attempts. Try again in about {minutes} minute(s).",
        headers={"Retry-After": str(retry_after)},
    )


def record_failed_login(request: Request, email: str) -> None:
    now = time.time()
    with _lock:
        for key in _keys(request, email):
            _failures[key].append(now)


def reset_login_failures(request: Request, email: str) -> None:
    """Successful login clears the account counter."""
    account_key, _ = _keys(request, email)
    with _lock:
        _failures.pop(account_key, None)
