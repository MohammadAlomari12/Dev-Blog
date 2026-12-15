from app.infrastructure.database.repositories.category_repository import CategoryRepository


class CategoriesService:
    def __init__(self, repository: CategoryRepository) -> None:
        self._repository = repository

    def list_categories(self) -> list[str]:
        return [category.name for category in self._repository.get_all_categories()]