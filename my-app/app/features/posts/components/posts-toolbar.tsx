import Link from "next/link";
import type { Author } from "../../authors/types";
import type { Category } from "../types";
import FilterBox from "../../../shared/filterbox";
import SearchBar from "../../../shared/searchbar";
import styles from "./posts-toolbar.module.css";

export default function PostsToolbar({
  authors,
  categories,
  search,
  category,
  authorId,
  searchResetKey,
  hasFilters,
  onSearchChange,
  onFilterChange,
  onClearFilters,
}: {
  authors: Author[];
  categories: Category[];
  search: string;
  category: string;
  authorId: string;
  searchResetKey: number;
  hasFilters: boolean;
  onSearchChange: (value: string) => void;
  onFilterChange: (key: "category" | "author_id", value: string) => void;
  onClearFilters: () => void;
}) {
  return (
    <div className={styles.listingControls}>
      <SearchBar
        value={search}
        resetKey={searchResetKey}
        onChange={onSearchChange}
      />
      <FilterBox
        authors={authors}
        categories={categories}
        selectedAuthorId={authorId}
        selectedCategory={category}
        onAuthorChange={(value) => onFilterChange("author_id", value)}
        onCategoryChange={(value) => onFilterChange("category", value)}
      />
      {hasFilters && (
        <Link
          className={styles.clearFilters}
          href="/posts"
          onClick={onClearFilters}
        >
          × Clear filters
        </Link>
      )}
    </div>
  );
}
