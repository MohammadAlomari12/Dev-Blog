"use client";

import AuthorTeam from "../features/authors/components/author-team";
import { useAuthors } from "../features/authors/hooks/use-authors";
import styles from "./page-content.module.css";

export default function AboutPageContent() {
  const { authors, error } = useAuthors();

  return (
    <section className={styles.content}>
      <h2 className={styles.teamHeading}>The team</h2>
      {error ? (
        <p role="alert">Could not load authors: {error}</p>
      ) : authors === null ? (
        <p>Loading authors...</p>
      ) : (
        <AuthorTeam authors={authors} />
      )}
    </section>
  );
}
