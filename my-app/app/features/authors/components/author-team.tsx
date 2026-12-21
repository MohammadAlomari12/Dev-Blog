"use client";

import type { Author } from "../types";
import AuthorAvatar from "./author-avatar";
import { EmptyState } from "../../../shared/async-state";
import styles from "./author-team.module.css";

export default function AuthorTeam({ authors }: { authors: Author[] }) {
  return (
    <>
      {authors.length === 0 ? (
        <EmptyState>No authors are available.</EmptyState>
      ) : (
        <div className={styles.team}>
          {authors.map((author, index) => (
            <div className={styles.member} key={author.id}>
              <AuthorAvatar
                author={author}
                colorIndex={index + 1}
                size="large"
              />
              <span>{author.name}</span>
              <span>
                {author.post_count}{" "}
                {author.post_count === 1 ? "post" : "posts"}
              </span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
