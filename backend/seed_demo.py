"""Fill a demo account with 6 months of sample transactions (local testing only).

Run from backend/:  python seed_demo.py
Login: demo@example.com / Demo12345. Each run resets only the demo account's data.
"""

import random
from datetime import date
from decimal import Decimal

from app.database import Base, SessionLocal, engine
from app.models import Transaction, User
from app.security import hash_password

DEMO_EMAIL = "demo@example.com"
DEMO_PASSWORD = "Demo12345"
MONTHS = 6

random.seed(42)  # same demo data on every run


def months_back(count: int) -> list[tuple[int, int]]:
    """The last `count` months as (year, month), oldest first."""
    today = date.today()
    result = []
    for i in range(count - 1, -1, -1):
        total = today.year * 12 + (today.month - 1) - i
        result.append((total // 12, total % 12 + 1))
    return result


def money(low: float, high: float) -> Decimal:
    """Random amount in [low, high], rounded to cents."""
    return Decimal(str(round(random.uniform(low, high), 2)))


def transactions_for_month(year: int, month: int) -> list[dict]:
    """One month of sample transactions, skipping future days."""
    # (type, category, day, description, min amount, max amount)
    plan = [
        ("income", "Salary", 5, "Monthly salary", 3200, 3600),
        ("income", "Scholarship", 10, "University scholarship", 400, 400),
        ("expense", "Housing", 1, "Rent", 850, 850),
        ("expense", "Bills", 3, "Electricity and internet", 90, 160),
        ("expense", "Food", 4, "Supermarket", 120, 220),
        ("expense", "Food", 14, "Supermarket", 100, 200),
        ("expense", "Food", 22, "Restaurant", 40, 110),
        ("expense", "Transport", 7, "Fuel", 60, 120),
        ("expense", "Transport", 20, "Bus pass", 25, 25),
        ("expense", "Shopping", 16, "Clothes", 50, 260),
        ("expense", "Entertainment", 18, "Cinema and concerts", 30, 120),
        ("expense", "Health", 12, "Pharmacy", 15, 70),
    ]

    rows = []
    for type_, category, day, description, low, high in plan:
        when = date(year, month, day)
        if when > date.today():
            continue
        rows.append(
            {
                "type": type_,
                "category": category,
                "date": when,
                "description": description,
                "amount": money(low, high),
            }
        )

    # Occasional extra income
    if random.random() < 0.5 and date(year, month, 25) <= date.today():
        rows.append(
            {
                "type": "income",
                "category": "Freelance",
                "date": date(year, month, 25),
                "description": "Freelance project",
                "amount": money(300, 900),
            }
        )
    return rows


def main() -> None:
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == DEMO_EMAIL).first()
        if user is None:
            user = User(email=DEMO_EMAIL, hashed_password=hash_password(DEMO_PASSWORD))
            db.add(user)
            db.flush()  # assigns user.id
            print(f"Created the demo account {DEMO_EMAIL}")
        else:
            print(f"Reusing the demo account {DEMO_EMAIL}")

        # Only the demo user's transactions
        deleted = db.query(Transaction).filter(Transaction.user_id == user.id).delete()
        print(f"Deleted {deleted} old demo transactions")

        added = 0
        for year, month in months_back(MONTHS):
            for row in transactions_for_month(year, month):
                db.add(Transaction(user_id=user.id, **row))
                added += 1

        db.commit()  # all or nothing
        print(f"Added {added} demo transactions over the last {MONTHS} months")
        print(f"Log in with:  {DEMO_EMAIL}  /  {DEMO_PASSWORD}")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
