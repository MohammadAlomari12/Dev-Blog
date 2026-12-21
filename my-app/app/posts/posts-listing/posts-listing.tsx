"use client";

import Pagination from "../../shared/pagination";
import { ErrorState, LoadingState } from "../../shared/async-state";
import { useState } from "react";
import CreatePostDialog from "../../features/posts/components/create-post-dialog/create-post-dialog";
import PostsGrid from "../../features/posts/components/posts-grid";
import PostsToolbar from "../../features/posts/components/posts-toolbar";
import { usePostsListing } from "../../features/posts/hooks/use-posts-listing";
import styles from "./posts-listing.module.css";
import buttonStyles from "../../shared/button.module.css";
import { useAuthCapabilities } from "../../features/auth/hooks/use-auth-capabilities";

export default function PostsListing() {
  const listing = usePostsListing();
  const [createPostStatus, setCreatePostStatus] = useState<string | null>(null);
  const { state: authState } = useAuthCapabilities();
  const canCreatePost =
    authState.status === "ready" &&
    authState.capabilities.canCreatePost;

  if (listing.error) {
    return (
      <ErrorState
        heading="Posts could not be loaded"
        message={listing.error}
        action={
          <button
            className={buttonStyles.button}
            type="button"
            onClick={listing.retry}
          >
            {listing.hasFilters ? "Clear filters and retry" : "Retry"}
          </button>
        }
      />
    );
  }

  if (!listing.result) {
    return <LoadingState>Loading posts...</LoadingState>;
  }

  return (
    <section className={styles.page} aria-busy={listing.isBusy}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Posts</h1>
        {canCreatePost && (
          <CreatePostDialog
            categories={listing.result.categories}
            onCreated={listing.reloadAfterCreate}
            onStatusChange={setCreatePostStatus}
          />
        )}
      </div>
      {createPostStatus && (
        <p className={styles.createdStatus} role="status">
          {createPostStatus}
        </p>
      )}
      {authState.status === "error" && (
        <p role="alert">
          Could not verify author permissions. Post creation is unavailable.
        </p>
      )}
      <PostsToolbar
        authors={listing.result.authors}
        categories={listing.result.categories}
        search={listing.search}
        category={listing.category}
        authorId={listing.authorId}
        searchResetKey={listing.searchResetKey}
        hasFilters={listing.hasFilters}
        onSearchChange={listing.updateSearch}
        onFilterChange={listing.updateFilter}
        onClearFilters={listing.clearPendingSearch}
      />
      <PostsGrid
        posts={listing.result.posts}
        returnUrl={
          listing.queryString
            ? `/posts?${listing.queryString}`
            : "/posts"
        }
      />
      <Pagination
        currentPage={listing.result.page}
        pageSize={listing.result.pageSize}
        metadata={listing.result.pagination}
        ariaLabel="Posts pagination"
        itemLabel="posts"
        onPageChange={(page) => listing.updatePage(page)}
        onPageSizeChange={(pageSize) => listing.updatePage(1, pageSize)}
      />
    </section>
  );
}
