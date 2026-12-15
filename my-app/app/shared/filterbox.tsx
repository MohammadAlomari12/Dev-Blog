"use client";

import type { Author } from "../features/authors/types";
import type { Category } from "../features/posts/types";
import styles from "./filterbox.module.css";
import visuallyHidden from "./visually-hidden.module.css";

type FilterBoxProps = {
  authors: Author[];
  categories: Category[];
  selectedAuthorId: string;
  selectedCategory: string;
  onAuthorChange: (authorId: string) => void;
  onCategoryChange: (category: string) => void;
};

export default function FilterBox({
  authors,
  categories,
  selectedAuthorId,
  selectedCategory,
  onAuthorChange,
  onCategoryChange,
}: FilterBoxProps) {
  return (
    <div className={styles.controls}>
      <label className={styles.control}>
        <span className={visuallyHidden.visuallyHidden}>Category</span>
        <select
          aria-label="Filter by category"
          value={selectedCategory}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.control}>
        <span className={visuallyHidden.visuallyHidden}>Author</span>
        <select
          aria-label="Filter by author"
          value={selectedAuthorId}
          onChange={(event) => onAuthorChange(event.target.value)}
        >
          <option value="">All authors</option>
          {authors.map((author) => (
            <option key={author.id} value={author.id}>
              {author.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}