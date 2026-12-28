from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload
from typing import Annotated

from db.database import get_db
from models import MenuItem, Category, User
from schemas.menu_item import CategoryWithItemsResponse, MenuItemCreate, MenuItemResponse
from schemas.category import CategoryCreate, CategoryResponse
from utils.auth import get_current_staff

router = APIRouter(
    prefix="/staff/menu",
    tags=["Staff Menu"]
)

@router.get("/", response_model=list[CategoryWithItemsResponse])
def get_staff_menu(
    staff: Annotated[User, Depends(get_current_staff)],
    db: Session = Depends(get_db)
):
    return db.query(Category).options(
        selectinload(Category.menu_items)
    ).all()

@router.post("/", response_model=MenuItemResponse, status_code=201)
def create_menu_item(
    data: MenuItemCreate,
    staff: Annotated[User, Depends(get_current_staff)],
    db: Session = Depends(get_db)
):
    category = db.query(Category).filter(
        Category.id == data.category_id
    ).first()

    if not category:
        raise HTTPException(404, "Category not found")

    menu_item = MenuItem(
        category_id=data.category_id,
        name=data.name,
        description=data.description,
        price=data.price,
        is_available=True
    )

    db.add(menu_item)
    db.commit()
    db.refresh(menu_item)

    return menu_item

@router.put("/{item_id}", response_model=MenuItemResponse)
def update_menu_item(
    item_id: int,
    data: MenuItemCreate,
    staff: Annotated[User, Depends(get_current_staff)],
    db: Session = Depends(get_db)
):
    menu_item = db.query(MenuItem).filter(
        MenuItem.id == item_id
    ).first()

    if not menu_item:
        raise HTTPException(404, "Menu item not found")

    category = db.query(Category).filter(
        Category.id == data.category_id
    ).first()

    if not category:
        raise HTTPException(404, "Category not found")

    menu_item.name = data.name
    menu_item.description = data.description
    menu_item.price = data.price
    menu_item.category_id = data.category_id

    db.commit()
    db.refresh(menu_item)

    return menu_item

@router.delete("/{item_id}")
def delete_menu_item(
    item_id: int,
    staff: Annotated[User, Depends(get_current_staff)],
    db: Session = Depends(get_db)
):
    menu_item = db.query(MenuItem).filter(
        MenuItem.id == item_id
    ).first()

    if not menu_item:
        raise HTTPException(404, "Menu item not found")

    menu_item.is_available = False

    db.commit()
    db.refresh(menu_item)

    return {"message": "Menu item deleted successfully"}

@router.patch("/{item_id}/restore", response_model=MenuItemResponse)
def restore_menu_item(
    item_id: int,
    staff: Annotated[User, Depends(get_current_staff)],
    db: Session = Depends(get_db)
):
    menu_item = db.query(MenuItem).filter(
        MenuItem.id == item_id
    ).first()

    if not menu_item:
        raise HTTPException(404, "Menu item not found")

    if menu_item.is_available:
        raise HTTPException(400, "Menu item is already available")

    menu_item.is_available = True

    db.commit()
    db.refresh(menu_item)

    return menu_item

@router.post("/categories", response_model=CategoryResponse, status_code=201)
def create_category(
    data: CategoryCreate,
    staff: Annotated[User, Depends(get_current_staff)],
    db: Session = Depends(get_db)
):
    existing_category = db.query(Category).filter(
        Category.name == data.name
    ).first()

    if existing_category:
        raise HTTPException(400, "Category already exists")

    category = Category(name=data.name)

    db.add(category)
    db.commit()
    db.refresh(category)

    return category

@router.put("/categories/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    data: CategoryCreate,
    staff: Annotated[User, Depends(get_current_staff)],
    db: Session = Depends(get_db)
):
    category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if not category:
        raise HTTPException(404, "Category not found")

    existing_category = db.query(Category).filter(
        Category.name == data.name,
        Category.id != category_id
    ).first()

    if existing_category:
        raise HTTPException(400, "Category name already exists")

    category.name = data.name

    db.commit()
    db.refresh(category)

    return category

@router.delete("/categories/{category_id}")
def delete_category(
    category_id: int,
    staff: Annotated[User, Depends(get_current_staff)],
    db: Session = Depends(get_db)
):
    category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if not category:
        raise HTTPException(404, "Category not found")

    if category.menu_items:
        raise HTTPException(
            400,
            "Cannot delete category because it contains menu items"
        )

    db.delete(category)
    db.commit()

    return {"message": "Category deleted successfully"}