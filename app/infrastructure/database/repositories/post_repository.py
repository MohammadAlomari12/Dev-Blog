from sqlalchemy import select
from sqlalchemy.orm import Session

from app.infrastructure.database.models import Category, Post


class PostRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def get_all_posts(self) -> list[Post]:
        stmt = select(Post)
        result = self.session.execute(stmt)
        return list(result.scalars().all())
    def get_post_by_id(self, post_id: int) -> Post | None:
        stmt = select(Post).where(Post.id == post_id)
        result = self.session.execute(stmt)
        return result.scalars().first()

    def create_post(
        self,
        *,
        title: str,
        body: str,
        author_id: int,
        category: Category,
        cover_image: str | None = None,
    ) -> Post:
        post = Post(
            title=title,
            body=body,
            author_id=author_id,
            cover_image=cover_image,
            categories=[category],
        )
        self.session.add(post)
        self.session.commit()
        self.session.refresh(post)
        return post