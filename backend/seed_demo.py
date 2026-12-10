"""
Fill the database with DEMO data, so you can see the dashboard charts working.

How to run it (from the backend folder, with the virtual environment active):

    python seed_demo.py

What it does:
    1. Creates the account  demo@example.com  with password  Demo12345
       (if the account already exists, it is reused).
    2. Deletes all the old transactions of THAT demo account only.
       Your own account and its transactions are never touched.
    3. Adds realistic incomes and expenses for the last 6 months
       (salary, rent, food, transport, shopping, ...).

Then log in to the app with the demo account and open the Dashboard.
You can run the script as many times as you want: every run starts the demo
account from a clean slate, so the data is never doubled.

Note: this is only for local testing. Never use this account on a real server.
"""

import random
from datetime import date
from decimal import Decimal

from app.database import Base, SessionLocal, engine
from app.models import Transaction, User
from app.security import hash_password

# example.com is a domain reserved for examples, so this is never a real person
DEMO_EMAIL = "demo@example.com"
DEMO_PASSWORD = "Demo12345"  # at least 8 characters, a letter and a number
MONTHS = 6  # how many months of history we create (the bar chart shows 6)

# The same "seed" gives the same random numbers every time, so the demo
# looks the same after every run. Change 42 to get different amounts.
random.seed(42)


def months_back(count: int) -> list[tuple[int, int]]:
    """The last `count` months as (year, month), oldest first.

    Example in December 2026 with count=3:
        [(2026, 10), (2026, 11), (2026, 12)]
    """
    today = date.today()
    result = []
    for i in range(count - 1, -1, -1):  # count-1, ..., 1, 0
        # Go back i months. "- 1" and "+ 1" because months are 1..12, not 0..11
        total = today.year * 12 + (today.month - 1) - i
        result.append((total // 12, total % 12 + 1))
    return result


def money(low: float, high: float) -> Decimal:
    """A random amount between low and high, rounded to 2 decimals (cents)."""
    return Decimal(str(round(random.uniform(low, high), 2)))


def transactions_for_month(year: int, month: int) -> list[dict]:
    """The incomes and expenses of one month.

    Each line is: (type, category, day, description, min amount, max amount).
    The amount is chosen at random between min and max, so every month is
    a bit different and the bars in the chart have different heights.
    """
    plan = [
        # ---- incomes
        ("income", "Salary", 5, "Monthly salary", 3200, 3600),
        ("income", "Scholarship", 10, "University scholarship", 400, 400),
        # ---- fixed expenses
        ("expense", "Housing", 1, "Rent", 850, 850),
        ("expense", "Bills", 3, "Electricity and internet", 90, 160),
        # ---- day-to-day expenses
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
        # Don't add transactions in the future (e.g. the 22nd when today is the 10th)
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

    # Some months have an extra income, so the chart is more interesting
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
    # Make sure the tables exist (same thing main.py does when the API starts)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # 1. Find the demo user, or create it
        user = db.query(User).filter(User.email == DEMO_EMAIL).first()
        if user is None:
            user = User(email=DEMO_EMAIL, hashed_password=hash_password(DEMO_PASSWORD))
            db.add(user)
            db.flush()  # sends the INSERT now, so user.id gets its value
            print(f"Created the demo account {DEMO_EMAIL}")
        else:
            print(f"Reusing the demo account {DEMO_EMAIL}")

        # 2. Remove its old transactions (only the demo user's!)
        deleted = db.query(Transaction).filter(Transaction.user_id == user.id).delete()
        print(f"Deleted {deleted} old demo transactions")

        # 3. Add the new ones, month by month
        added = 0
        for year, month in months_back(MONTHS):
            for row in transactions_for_month(year, month):
                db.add(Transaction(user_id=user.id, **row))  # **row = unpack the dict
                added += 1

        # Nothing is saved until commit(). If anything above failed, the
        # `except` below undoes everything, so we never save half the data.
        db.commit()
        print(f"Added {added} demo transactions over the last {MONTHS} months")
        print(f"Log in with:  {DEMO_EMAIL}  /  {DEMO_PASSWORD}")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


# Runs main() only when you start the file directly (python seed_demo.py),
# not when another file imports it
if __name__ == "__main__":
    main()
