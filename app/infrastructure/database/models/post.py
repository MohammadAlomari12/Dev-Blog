from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import String, Text, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.infrastructure.database.base import Base
from app.infrastructure.database.models.post_category import post_categories

if TYPE_CHECKING:
    from app.infrastructure.database.models.author import Author
    from app.infrastructure.database.models.category import Category


class Post(Base):
    __tablename__ = "posts"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    author_id: Mapped[int] = mapped_column(
        ForeignKey("authors.id", ondelete="CASCADE"), 
        nullable=False, 
        index=True
    )
    cover_image: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    author: Mapped["Author"] = relationship(
        "Author",
        back_populates="posts",
        lazy="select",
    )

    categories: Mapped[list["Category"]] = relationship(
        "Category",
        secondary=post_categories,
        back_populates="posts",
        lazy="select",
    )

