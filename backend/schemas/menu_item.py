from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field
from schemas.category import CategoryResponse

class MenuItemCreate(BaseModel):
    category_id: int
    name: str
    description: Optional[str] = None
    price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    is_available: bool = True

class MenuItemAvailabilityUpdate(BaseModel):
    is_available: bool

class MenuItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int
    name: str
    description: Optional[str]
    price: Decimal
    is_available: bool

class CategoryWithItemsResponse(CategoryResponse):
    menu_items: list[MenuItemResponse]