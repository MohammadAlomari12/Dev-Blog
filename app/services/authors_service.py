from app.infrastructure.database.repositories.author_repository import AuthorRepository
from app.schemas import AuthorRead


class AuthorsService:
    def __init__(self, repository: AuthorRepository) -> None:
        self._repository = repository

    def list_authors(self) -> list[AuthorRead]:
        authors = self._repository.get_all_authors()
        return [
            AuthorRead(
                id=author.id,
                name=author.name,
                role=author.role,
            )
            for author in authors
        ]
