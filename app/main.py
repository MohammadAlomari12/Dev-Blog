from fastapi import FastAPI

from app.api.routes import router
from app.infrastructure.database.base import Base
from app.infrastructure.database.engine import engine
from app.infrastructure.database.models import Author, Category, Post


def create_app() -> FastAPI:
    application = FastAPI()
    Base.metadata.create_all(bind=engine)
    application.include_router(router)
    return application


app = create_app()
