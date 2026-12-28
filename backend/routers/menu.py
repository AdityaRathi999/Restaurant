from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, selectinload, with_loader_criteria

from db.database import get_db
from models import Category, MenuItem
from schemas.menu_item import CategoryWithItemsResponse

router = APIRouter(
    prefix="/menu",
    tags=["Menu"]
)

@router.get("/", response_model=list[CategoryWithItemsResponse])
def get_menu(db: Session = Depends(get_db)):

    categories = db.query(Category).options(
        selectinload(Category.menu_items),
        with_loader_criteria(
            MenuItem,
            MenuItem.is_available == True
        )
    ).all()
    return categories