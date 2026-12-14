import { Suspense } from "react";
import PostsListing from "./posts-listing/posts-listing";
import { LoadingState } from "../shared/async-state";

export default function PostsPage() {
  return (
    <Suspense fallback={<LoadingState>Loading posts...</LoadingState>}>
      <PostsListing />
    </Suspense>
  );
}
