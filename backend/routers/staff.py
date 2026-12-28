from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Annotated

from db.database import get_db
from models import Order, User
from schemas.order import OrderResponse
from utils.auth import get_current_staff

router = APIRouter(
    prefix="/staff",
    tags=["Staff"]
)

@router.get("/orders", response_model=list[OrderResponse])
def get_all_orders(
    staff: Annotated[User, Depends(get_current_staff)],
    db: Session = Depends(get_db)
):
    return db.query(Order).order_by(
        Order.created_at.desc()
    ).all()