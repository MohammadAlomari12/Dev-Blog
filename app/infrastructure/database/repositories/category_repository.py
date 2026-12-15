from sqlalchemy import select
from app.infrastructure.database.models import Category
from sqlalchemy.orm import Session

class CategoryRepository:
    def __init__(self, session: Session)->None:
        self.session = session

    def get_all_categories(self)->list[Category]:
        stmt = select(Category)
        result = self.session.execute(stmt)
        return list(result.scalars().all())