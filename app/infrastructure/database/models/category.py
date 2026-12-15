from typing import TYPE_CHECKING

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.infrastructure.database.base import Base
from app.infrastructure.database.models.post_category import post_categories

if TYPE_CHECKING:
    from app.infrastructure.database.models.post import Post


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)

    posts: Mapped[list["Post"]] = relationship(
        "Post",
        secondary=post_categories,
        back_populates="categories",
        lazy="select",
    )

