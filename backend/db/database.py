from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
# import models

from core.config import settings

engine = create_engine(
    url=settings.DATABASE_URL
)

SessionLocal = sessionmaker(autoflush=False, autocommit=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_tables():
    from models.category import Category
    from models.menu_item import MenuItem
    from models import User
    from models.order import Order
    from models.order_item import OrderItem

    Base.metadata.create_all(bind=engine)