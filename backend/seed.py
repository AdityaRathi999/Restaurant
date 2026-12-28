from db.database import SessionLocal
from models import Category, MenuItem

with SessionLocal.begin() as db:
    categories = {}
    for name in ["Starters", "Main Course"]:
        category = db.query(Category).filter(Category.name == name).first()
        if not category:
            category = Category(name=name)
            db.add(category)
            db.flush()
        categories[name] = category

    menu_items = [
        (categories["Starters"], "Tomato Soup", "Fresh tomato soup", 120),
        (categories["Starters"], "French Fries", "Crispy potato fries", 150),
        (
            categories["Main Course"],
            "Paneer Butter Masala",
            "Paneer in creamy gravy",
            250
        )
    ]

    for category, name, description, price in menu_items:
        existing_item = db.query(MenuItem).filter(
            MenuItem.category_id == category.id,
            MenuItem.name == name
        ).first()
        if not existing_item:
            db.add(
                MenuItem(
                    category_id=category.id,
                    name=name,
                    description=description,
                    price=price,
                    is_available=True
                )
            )

print("Restaurant menu and staff account are ready.")
