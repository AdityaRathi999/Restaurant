from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

# Received from frontend for each item
class OrderItemCreate(BaseModel):
    menu_item_id: int
    quantity: int = Field(gt=0)

# Received when creating an order
class OrderCreate(BaseModel):
    items: list[OrderItemCreate] = Field(min_length=1)

# Small menu item details inside an order response
class MenuItemBriefResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str

# Returned for each order item
class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    menu_item_id: int
    quantity: int
    unit_price: Decimal
    menu_item: MenuItemBriefResponse

# Returned when fetching an order
class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    status: str
    total_amount: Decimal
    created_at: datetime
    order_items: list[OrderItemResponse]

# Used by staff to update order status
class OrderStatusUpdate(BaseModel):
    status: Literal[
        "pending",
        "confirmed",
        "preparing",
        "ready",
        "completed",
        "cancelled"
    ]