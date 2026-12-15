"use client";

import Image from "next/image";
import Link from "next/link";
import type { PostWithAuthor } from "../../types";
import AuthorAvatar from "../../../authors/components/author-avatar";
import CategoryPill from "../category-pill";
import PostImageNotice from "../post-image-notice";
import styles from "./post-card.module.css";

export default function PostCard({
  post,
  index,
  returnUrl,
}: {
  post: PostWithAuthor;
  index: number;
  returnUrl: string;
}) {
  return (
    <Link
      className={styles.card}
      href={`/posts/${post.id}`}
      onClick={() => {
        window.sessionStorage.setItem(
          `devblog:post-return:${post.id}`,
          returnUrl,
        );
      }}
    >
      {post.coverImage && (
        <Image
          className={styles.image}
          src={post.coverImage}
          alt=""
          width={800}
          height={450}
          loading={index < 3 ? "eager" : "lazy"}
          sizes="(max-width: 680px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      )}
      <div className={styles.content}>
        <CategoryPill category={post.category} />
        {post.coverImageError && (
          <PostImageNotice />
        )}
        <h2 className={styles.title}>{post.title}</h2>
        <div className={styles.meta}>
          <span className={styles.author}>
            <AuthorAvatar author={post.author} />
            {post.author?.name ?? "Author unavailable"}
          </span>
          <time dateTime={post.createdAt}>
            {new Date(post.createdAt).toLocaleDateString("en", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </time>
        </div>
      </div>
    </Link>
  );
}
