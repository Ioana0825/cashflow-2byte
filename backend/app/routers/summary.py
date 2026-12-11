"""Dashboard totals, summed by PostgreSQL."""

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import case, func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Transaction, User
from app.schemas import CategoryTotal, MonthlyTotal, SummaryOut
from app.security import get_current_user

router = APIRouter(prefix="/api/summary", tags=["summary"])


def month_range(month: str) -> tuple[date, date]:
    """'2026-11' -> (2026-11-01, 2026-12-01), end excluded."""
    try:
        year, mon = (int(part) for part in month.split("-"))
        start = date(year, mon, 1)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="month must look like YYYY-MM, e.g. 2026-11",
        )
    end = date(year + 1, 1, 1) if mon == 12 else date(year, mon + 1, 1)
    return start, end


@router.get("", response_model=SummaryOut)
def get_summary(
    month: Optional[str] = Query(default=None, description="Optional, e.g. 2026-11"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Total income, total expenses and balance of the logged-in user."""
    filters = [Transaction.user_id == current_user.id]
    if month:
        start, end = month_range(month)
        filters += [Transaction.date >= start, Transaction.date < end]

    # Both totals in one query; coalesce turns "no rows" into 0
    income_sum = func.coalesce(
        func.sum(case((Transaction.type == "income", Transaction.amount), else_=0)), 0
    )
    expense_sum = func.coalesce(
        func.sum(case((Transaction.type == "expense", Transaction.amount), else_=0)), 0
    )
    total_income, total_expenses, count = (
        db.query(income_sum, expense_sum, func.count(Transaction.id))
        .filter(*filters)
        .one()
    )

    # Per category, biggest first
    category_rows = (
        db.query(
            Transaction.category,
            Transaction.type,
            func.sum(Transaction.amount).label("total"),
        )
        .filter(*filters)
        .group_by(Transaction.category, Transaction.type)
        .order_by(func.sum(Transaction.amount).desc())
        .all()
    )

    return SummaryOut(
        total_income=float(total_income),
        total_expenses=float(total_expenses),
        balance=float(total_income - total_expenses),
        transaction_count=count,
        by_category=[
            CategoryTotal(category=row.category, type=row.type, total=float(row.total))
            for row in category_rows
        ],
    )


@router.get("/monthly", response_model=list[MonthlyTotal])
def get_monthly_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Income and expenses for every month that has transactions (oldest first)."""
    # 2026-11-20 -> 2026-11-01, so a month groups together
    month_col = func.date_trunc("month", Transaction.date).label("month")
    rows = (
        db.query(
            month_col,
            func.sum(case((Transaction.type == "income", Transaction.amount), else_=0)),
            func.sum(case((Transaction.type == "expense", Transaction.amount), else_=0)),
        )
        .filter(Transaction.user_id == current_user.id)
        .group_by(month_col)
        .order_by(month_col)
        .all()
    )

    return [
        MonthlyTotal(
            month=month.strftime("%Y-%m"),
            income=float(income),
            expenses=float(expenses),
            balance=float(income - expenses),
        )
        for month, income, expenses in rows
    ]
