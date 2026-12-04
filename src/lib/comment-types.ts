export const commentNameLimit = 30;
export const commentBodyLimit = 500;
export const commentStatuses = ["PENDING", "APPROVED", "REJECTED"] as const;

export type CommentStatus = (typeof commentStatuses)[number];
export type ReviewAction = "approve" | "reject";

export interface PublicComment {
  id: number;
  name: string;
  body: string;
  publishedAt: string;
}

export interface ReviewComment {
  id: number;
  name: string;
  body: string;
  status: CommentStatus;
  createdAt: string;
  site: { slug: string; name: string };
}

export interface CommentPage<T> {
  items: T[];
  nextCursor: string | null;
}

export interface CommentChallenge {
  token: string;
  image: string;
}
