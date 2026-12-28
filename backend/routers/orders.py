from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from decimal import Decimal
from typing import Annotated

from db.database import get_db
from models import Order, OrderItem, User, MenuItem
from schemas.order import (
    OrderCreate,
    OrderResponse,
    OrderStatusUpdate
)
from utils.auth import get_current_user, get_current_staff

router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)

@router.post("/", response_model=OrderResponse)
def create_order(
    data: OrderCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    if current_user.role != "customer":
        raise HTTPException(
            status_code=403,
            detail="Customer access required"
        )

    total = Decimal("0.00")
    order_items = []

    for item in data.items:
        menu_item = db.query(MenuItem).filter(
            MenuItem.id == item.menu_item_id
        ).first()

        if not menu_item:
            raise HTTPException(404, "Menu item not found")

        if not menu_item.is_available:
            raise HTTPException(400, f"{menu_item.name} is unavailable")

        item_total = menu_item.price * item.quantity
        total += item_total

        order_items.append(
            OrderItem(
                menu_item_id=menu_item.id,
                quantity=item.quantity,
                unit_price=menu_item.price
            )
        )

    try:
        order = Order(
            user_id=current_user.id,
            total_amount=total,
            status="pending"
        )

        db.add(order)
        db.flush()

        for item in order_items:
            item.order_id = order.id
            db.add(item)

        db.commit()
        db.refresh(order)

        return order

    except Exception:
        db.rollback()
        raise

@router.get("/", response_model=list[OrderResponse])
def get_orders(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    return db.query(Order).filter(
        Order.user_id == current_user.id
    ).all()

# GET /orders/1
@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    return order

ALLOWED_TRANSITIONS = {
    "pending": ["confirmed", "cancelled"],
    "confirmed": ["preparing", "cancelled"],
    "preparing": ["ready"],
    "ready": ["completed"],
    "completed": [],
    "cancelled": []
}

# PATCH /orders/1/status
@router.patch("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    staff: Annotated[User, Depends(get_current_staff)],
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    allowed_statuses = ALLOWED_TRANSITIONS.get(order.status, [])

    if data.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot change status from {order.status} to {data.status}"
        )


    order.status = data.status

    db.commit()
    db.refresh(order)

    return order