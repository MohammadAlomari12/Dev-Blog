import { EmptyState } from "../../../shared/async-state";
import type { PostWithAuthor } from "../types";
import PostCard from "./post-card/post-card";
import styles from "./posts-grid.module.css";

export default function PostsGrid({
  posts,
  returnUrl,
}: {
  posts: PostWithAuthor[];
  returnUrl: string;
}) {
  if (posts.length === 0) {
    return <EmptyState>No posts match these filters.</EmptyState>;
  }

  return (
    <div className={styles.grid}>
      {posts.map((post, index) => (
        <PostCard
          key={post.id}
          post={post}
          index={index}
          returnUrl={returnUrl}
        />
      ))}
    </div>
  );
}
