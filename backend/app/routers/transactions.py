"""Transaction CRUD.

Every query is scoped to current_user; another user's id answers 404, not 403.
"""

from datetime import date
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Transaction, User
from app.schemas import TransactionCreate, TransactionOut, TransactionType
from app.security import get_current_user

router = APIRouter(prefix="/api/transactions", tags=["transactions"])


def get_own_transaction(transaction_id: int, user: User, db: Session) -> Transaction:
    """The user's transaction with this id, or 404."""
    transaction = (
        db.query(Transaction)
        .filter(Transaction.id == transaction_id, Transaction.user_id == user.id)
        .first()
    )
    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found."
        )
    return transaction


@router.get("", response_model=list[TransactionOut])
def list_transactions(
    type: Optional[TransactionType] = None,
    category: Optional[str] = Query(default=None, max_length=50),
    # "from" is a Python keyword, hence the alias
    date_from: Optional[date] = Query(default=None, alias="from"),
    date_to: Optional[date] = Query(default=None, alias="to"),
    sort: Literal["newest", "oldest"] = "newest",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Transaction history of the logged-in user, in chronological order."""
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)

    if type:
        query = query.filter(Transaction.type == type)
    if category:
        # Case-insensitive match
        query = query.filter(
            func.lower(Transaction.category) == category.strip().lower()
        )
    if date_from:
        query = query.filter(Transaction.date >= date_from)
    if date_to:
        query = query.filter(Transaction.date <= date_to)

    # Same date -> order by id
    if sort == "newest":
        query = query.order_by(Transaction.date.desc(), Transaction.id.desc())
    else:
        query = query.order_by(Transaction.date.asc(), Transaction.id.asc())

    return query.all()


@router.get("/{transaction_id}", response_model=TransactionOut)
def get_transaction(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """One transaction of the logged-in user."""
    return get_own_transaction(transaction_id, current_user, db)


@router.post("", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(
    data: TransactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Add a new income or expense for the logged-in user."""
    # user_id always comes from the token, never from the body
    transaction = Transaction(**data.model_dump(), user_id=current_user.id)
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    return transaction


@router.put("/{transaction_id}", response_model=TransactionOut)
def update_transaction(
    transaction_id: int,
    data: TransactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Replace all fields of an existing transaction."""
    transaction = get_own_transaction(transaction_id, current_user, db)

    for field, value in data.model_dump().items():
        setattr(transaction, field, value)

    db.commit()
    db.refresh(transaction)
    return transaction


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a transaction."""
    transaction = get_own_transaction(transaction_id, current_user, db)
    db.delete(transaction)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
