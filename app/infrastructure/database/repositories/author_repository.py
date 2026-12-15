from sqlalchemy import select
from app.infrastructure.database.models import Author
from sqlalchemy.orm import Session
class AuthorRepository:
    def __init__(self,session:Session)->None:
        self.session = session

    def get_all_authors(self) -> list[Author]:
        stmt = select(Author)
        result = self.session.execute(stmt)
        return list(result.scalars().all())