import type { Author } from "../authors/types";
import type { PaginationMetadata } from "../../common/types/pagination";

export type Category = string;

export type Post = {
  id: number;
  title: string;
  body: string;
  category: Category;
  coverImage: string | null;
  coverImageError?: string;
  authorId: number;
  createdAt: string;
};

export type PostWithAuthor = Post & {
  author: Author | null;
};

export type PostsResponse = {
  posts: PostWithAuthor[];
  authors: Author[];
  categories: Category[];
  page: number;
  pageSize: number;
  pagination: PaginationMetadata;
};
