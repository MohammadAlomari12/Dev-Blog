"use client";

import type { PaginationMetadata } from "../common/types/pagination";
import styles from "./pagination.module.css";

type PaginationProps = {
  currentPage: number;
  pageSize: number;
  metadata: PaginationMetadata;
  ariaLabel?: string;
  itemLabel?: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

const pageSizeOptions = [6, 12, 24];

export default function Pagination({
  currentPage,
  pageSize,
  metadata,
  ariaLabel = "Pagination",
  itemLabel = "results",
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const totalPages = metadata.totalPages;
  const pageSizeChoices = [...new Set([...pageSizeOptions, pageSize])].sort(
    (first, second) => first - second,
  );
  const firstItem =
    metadata.totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastItem =
    metadata.totalCount === undefined
      ? undefined
      : Math.min(currentPage * pageSize, metadata.totalCount);
  const summary =
    metadata.totalCount === undefined
      ? `Page ${currentPage}`
      : `Showing ${firstItem}-${lastItem} of ${metadata.totalCount} ${itemLabel}`;
  const firstVisiblePage = Math.max(1, currentPage - 2);
  const lastVisiblePage = Math.min(totalPages ?? currentPage, currentPage + 2);

  return (
    <nav className={styles.pagination} aria-label={ariaLabel}>
      <p className={styles.summary}>{summary}</p>
      <div className={styles.controls}>
        <button
          className={styles.arrow}
          type="button"
          aria-label="Previous page"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <span className={styles.desktopLabel}>← Previous</span>
          <span className={styles.mobileLabel}>← Prev</span>
        </button>
        <p className={styles.status}>
          {totalPages === undefined
            ? `Page ${currentPage}`
            : `Page ${currentPage} of ${totalPages}`}
        </p>
        {totalPages !== undefined && totalPages > 1 && (
          <div className={styles.numbers}>
            {Array.from(
              { length: lastVisiblePage - firstVisiblePage + 1 },
              (_, index) => firstVisiblePage + index,
            ).map((page) => (
              <button
                aria-current={page === currentPage ? "page" : undefined}
                className={`${styles.number} ${
                  page === currentPage ? styles.current : ""
                }`}
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
              >
                {page}
              </button>
            ))}
          </div>
        )}
        <button
          className={styles.arrow}
          type="button"
          aria-label="Next page"
          disabled={!metadata.hasNextPage}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <span className={styles.desktopLabel}>Next →</span>
          <span className={styles.mobileLabel}>Next →</span>
        </button>
        <label className={styles.pageSize}>
          <span>Per page</span>
          <select
            aria-label="Results per page"
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
          >
            {pageSizeChoices.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>
    </nav>
  );
}
