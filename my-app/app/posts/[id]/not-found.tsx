import Link from "next/link";
import styles from "./not-found.module.css";
import buttonStyles from "../../shared/button.module.css";

export default function PostNotFound() {
  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>404 · ARTICLE NOT FOUND</p>
      <h1>Post not found</h1>
      <p>This post may have been moved or no longer exists.</p>
      <Link className={buttonStyles.button} href="/posts">
        Back to posts
      </Link>
    </section>
  );
}
