import { notFound } from "next/navigation";
import { connection } from "next/server";
import PostDetails from "./post-detail";
import { fetchPostById } from "../../features/posts/services/post-detail-service";
import { ErrorState } from "../../shared/async-state";

type PostPageProps = {
  params: Promise<{ id: string }>;
};

export const instant = false;

export default async function PostPage({ params }: PostPageProps) {
  await connection();
  const { id } = await params;
  const postId = Number(id);

  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(postId)) {
    notFound();
  }

  let post;
  try {
    post = await fetchPostById(id);
  } catch (error) {
    return (
      <PostLoadError
        message={
          error instanceof Error ? error.message : "Unable to read post data."
        }
      />
    );
  }

  if (!post) notFound();
  return <PostDetails post={post} />;
}

function PostLoadError({ message }: { message: string }) {
  return (
    <ErrorState heading="Post could not be loaded" message={message} />
  );
}
