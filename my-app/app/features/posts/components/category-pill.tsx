import styles from "./category-pill.module.css";

export default function CategoryPill({ category }: { category: string }) {
  return <span className={styles.pill}>{category}</span>;
}
