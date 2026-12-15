"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Author } from "../../../authors/types";
import type { Category } from "../../types";
import { createPost } from "../../services/posts-service";
import styles from "./create-post-dialog.module.css";
import buttonStyles from "../../../../shared/button.module.css";

export default function CreatePostDialog({
  authors,
  categories,
  onCreated,
  onStatusChange,
}: {
  authors: Author[];
  categories: Category[];
  onCreated: () => void;
  onStatusChange: (status: string | null) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canCreatePost = authors.length > 0 && categories.length > 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    onStatusChange(null);

    const formData = new FormData(event.currentTarget);
    const authorId = Number(formData.get("authorId"));
    if (!Number.isSafeInteger(authorId) || authorId < 1) {
      setError("Select an author before submitting.");
      setIsSubmitting(false);
      return;
    }

    try {
      await createPost({
        title: String(formData.get("title") ?? "").trim(),
        body: String(formData.get("body") ?? "").trim(),
        category: String(formData.get("category") ?? ""),
        authorId,
        coverImage: String(formData.get("coverImage") ?? "").trim(),
      });
      onStatusChange("Post created successfully.");
      dialogRef.current?.close();
      onCreated();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not create post.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <button
        className={buttonStyles.button}
        type="button"
        onClick={() => {
          setError(null);
          onStatusChange(null);
          dialogRef.current?.showModal();
        }}
      >
        Create post
      </button>
      <dialog
        className={styles.dialog}
        ref={dialogRef}
        aria-labelledby="create-post-title"
        onClose={() => setError(null)}
      >
        <h2 id="create-post-title">Create a post</h2>
        <form className={styles.form} onSubmit={handleSubmit}>
          <label>
            Title
            <input name="title" required maxLength={120} />
          </label>
          <label>
            Body
            <textarea name="body" required rows={6} />
          </label>
          <label>
            Cover image URL (optional)
            <input
              name="coverImage"
              type="url"
              placeholder="https://picsum.photos/seed/example/800/450"
            />
          </label>
          <div className={styles.controls}>
            <label>
              Category
              <select
                name="category"
                required
                defaultValue={categories[0] ?? ""}
                disabled={!canCreatePost}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Author
              <select
                name="authorId"
                required
                defaultValue={authors[0]?.id ?? ""}
                disabled={!canCreatePost}
              >
                {authors.map((author) => (
                  <option key={author.id} value={author.id}>
                    {author.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {!canCreatePost && (
            <p role="alert">
              A post cannot be created until the API returns authors and
              categories.
            </p>
          )}
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <button
              className={`${buttonStyles.button} ${styles.cancel}`}
              type="button"
              disabled={isSubmitting}
              onClick={() => dialogRef.current?.close()}
            >
              Cancel
            </button>
            <button
              className={buttonStyles.button}
              type="submit"
              disabled={isSubmitting || !canCreatePost}
            >
              {isSubmitting ? "Submitting..." : "Submit post"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
