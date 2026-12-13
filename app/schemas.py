from datetime import datetime
from typing import Literal

from pydantic import AliasChoices, BaseModel, Field

Category = Literal["CSS", "React", "Testing", "TypeScript", "Performance", "Career"]


class PostCreate(BaseModel):
    title: str = Field(min_length=3, max_length=120)
    body: str = Field(min_length=1)
    category: Category
    author_id: int = Field(gt=0, validation_alias=AliasChoices("author_id", "authorId"))
    cover_image: str | None = Field(
        default=None,
        validation_alias=AliasChoices("cover_image", "coverImage"),
    )


class PostRead(PostCreate):
    id: int
    created_at: datetime = Field(
        validation_alias=AliasChoices("created_at", "createdAt")
    )
    author_name: str | None = Field(
        default=None,
        validation_alias=AliasChoices("author_name", "authorName"),
        serialization_alias="authorName",
    )


class PostPage(BaseModel):
    items: list[PostRead]
    total: int
    page: int
    page_size: int
