import Image from "next/image";
import type { PostWithAuthor } from "../../features/posts/types";
import BackToPosts from "./back-to-posts";
import AuthorAvatar from "../../features/authors/components/author-avatar";
import CategoryPill from "../../features/posts/components/category-pill";
import PostImageNotice from "../../features/posts/components/post-image-notice";
import styles from "./post-detail.module.css";

export default function PostDetails({ post }: { post: PostWithAuthor }) {
  return (
    <article className={styles.detail}>
      <BackToPosts postId={post.id} />
      {post.coverImage && (
        <Image
          className={styles.image}
          src={post.coverImage}
          alt=""
          width={1200}
          height={675}
          priority
          sizes="(max-width: 760px) 100vw, 900px"
        />
      )}
      {!post.coverImage && post.coverImageError && (
        <PostImageNotice />
      )}
      <div className={styles.heading}>
        <CategoryPill category={post.category} />
        <h1>{post.title}</h1>
        <p className={styles.meta}>
          <AuthorAvatar author={post.author} />
          {post.author?.name ?? "Author unavailable"}
          <span>
            posts count: {post.author?.post_count ?? 0}
          </span>
          <span aria-hidden="true"> · </span>
          <time dateTime={post.createdAt}>
            {new Date(post.createdAt).toLocaleDateString("en", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </time>
        </p>
      </div>
      <div className={styles.body}>
        {post.body.split("\n").filter(Boolean).map((paragraph, index) => (
          <p key={`${index}-${paragraph}`}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
