/** An article / story in the Knowledge Center, as returned by the API (/api/articles). */
export interface Article {
  id: string;
  title: string;
  slug: string;
  /** One-paragraph teaser shown on cards. */
  summary: string;
  /** Body in Markdown (headings, bold/italic, lists, links, images, quotes, tables). Omitted in list responses. */
  content?: string;
  coverImageUrl?: string | null;
  /** e.g. "Story", "Update", "Insight". */
  category?: string | null;
  author?: string | null;
  isPublished: boolean;
  /** ISO date; set when the article is first published. */
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleListResponse {
  success: boolean;
  data: Article[];
  categories: string[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}
