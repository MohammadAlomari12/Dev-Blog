
from fastapi import Depends
from app.infrastructure.database.repositories.post_repository import PostRepository
from app.services.posts_service import PostsService
from sqlalchemy.orm import Session
from app.infrastructure.database.repositories.category_repository import CategoryRepository
from app.services.categories_service import CategoriesService
from app.infrastructure.database.repositories.author_repository import AuthorRepository
from app.services.authors_service import AuthorsService
from app.controllers.authors_controller import AuthorsController
from app.controllers.categories_controller import CategoriesController
from app.controllers.posts_controller import PostsController

from app.infrastructure.database.session import SessionLocal


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


def get_posts_controller(
    db: Session = Depends(get_db)
):
    repository = PostRepository(db)
    service = PostsService(
        post_repository=repository,
        author_repository=AuthorRepository(db),
        category_repository=CategoryRepository(db)
    )
    return PostsController(service)


def get_authors_controller(
    db: Session = Depends(get_db)
):
    repository = AuthorRepository(db)
    service = AuthorsService(repository)
    return AuthorsController(service)


def get_categories_controller(
    db: Session = Depends(get_db)
):
    repository = CategoryRepository(db)
    service = CategoriesService(repository)
    return CategoriesController(service)
