"""Pydantic schemas: validate the JSON that goes in and shape what comes out.

...Create = request body, ...Out = response body.
"""

from datetime import date, datetime
from decimal import Decimal
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

TransactionType = Literal["income", "expense"]


# ---------------------------------------------------------------- users / auth


class UserCreate(BaseModel):
    """Body of POST /api/auth/register."""

    email: EmailStr
    password: str = Field(min_length=8, max_length=72)

    @field_validator("password")
    @classmethod
    def password_is_strong_enough(cls, value: str) -> str:
        # bcrypt limit is 72 bytes, not characters
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password is too long")
        # Same rule as the frontend
        if not any(ch.isalpha() for ch in value) or not any(ch.isdigit() for ch in value):
            raise ValueError("Password must contain at least one letter and one number")
        return value


class UserLogin(BaseModel):
    """Body of POST /api/auth/login."""

    email: EmailStr
    password: str = Field(min_length=1, max_length=128)  # cap avoids huge inputs


class UserOut(BaseModel):
    """Public user data (no password)."""

    model_config = ConfigDict(from_attributes=True)  # read from ORM objects

    id: int
    email: EmailStr
    created_at: datetime


class TokenOut(BaseModel):
    """Login/register response."""

    token: str
    token_type: str = "bearer"
    user: UserOut


# ---------------------------------------------------------------- transactions


class TransactionCreate(BaseModel):
    """Body of POST /api/transactions and PUT /api/transactions/{id}."""

    type: TransactionType
    amount: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    category: str = Field(min_length=1, max_length=50)
    date: date
    description: Optional[str] = Field(default=None, max_length=255)

    @field_validator("category")
    @classmethod
    def category_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Category cannot be empty")
        return value

    @field_validator("date")
    @classmethod
    def date_is_realistic(cls, value: date) -> date:
        # Catches typos like year 0202 or 20266
        if not 1900 <= value.year <= 2100:
            raise ValueError("Date must be between 1900 and 2100")
        return value

    @field_validator("description")
    @classmethod
    def empty_description_becomes_none(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        value = value.strip()
        return value or None


class TransactionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    type: TransactionType
    amount: float  # JSON number instead of a Decimal string
    category: str
    date: date
    description: Optional[str]
    created_at: datetime
    updated_at: datetime


# ---------------------------------------------------------------- summary


class CategoryTotal(BaseModel):
    category: str
    type: TransactionType
    total: float


class SummaryOut(BaseModel):
    """Body of GET /api/summary."""

    total_income: float
    total_expenses: float
    balance: float
    transaction_count: int
    by_category: list[CategoryTotal]


class MonthlyTotal(BaseModel):
    """One item of GET /api/summary/monthly."""

    month: str  # "2026-11"
    income: float
    expenses: float
    balance: float
