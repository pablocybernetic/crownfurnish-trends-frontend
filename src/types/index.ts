export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'editor';
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  publishedPosts?: number;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  publishedPosts?: number;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  product_link: string | null;
  image_banner: string | null;
  image_primary: string | null;
  status: 'draft' | 'published';
  published_at: string;
  category: Category | null;
  tags: Tag[];
  author: { id: number; name: string };
  meta: {
    title: string;
    canonical: string;
    description?: string;
    jsonld?: string;
  };
  canonical_url: string;
  created_at: string;
  updated_at: string;
}

export interface PostFilters {
  page?: number;
  per_page?: number;
  search?: string;
  category?: string;
  tag?: string;
  status?: string;\n  include_drafts?: boolean;
  sort?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  links: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number;
    last_page: number;
    per_page: number;
    to: number;
    total: number;
  };
}

export interface ApiResponse<T> {
  message?: string;
  data?: T;
  user?: User;
  errors?: Record<string, string[]>;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthToken {
  token: string;
  expires_at: string;
}

export interface AuthSuccessPayload extends AuthToken {\n  user: User;\n  message?: string;\n}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  loading: boolean;
  isAuthenticated: boolean;
}

export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
}

export interface PostMetaInput {
  title?: string;
  description?: string;
  canonical?: string;
  jsonld?: string;
}

export interface PostPayload {
  title: string;
  excerpt: string;
  body: string;
  status?: PostStatus;
  category_id?: number | null;
  tags?: number[];
  product_link?: string | null;
  image_banner?: string | null;
  image_primary?: string | null;
  meta?: PostMetaInput;
}

export interface PostUpdatePayload extends Partial<Omit<PostPayload, 'tags'>> {
  tags?: number[];
}

export interface CategoryPayload {
  name: string;
}

export interface TagPayload {
  name: string;
}

export interface PostTagPayload {
  tags: number[];
}

export interface UploadResponse {
  path: string;
  url?: string;
}

export type UserRole = 'admin' | 'editor';
export type PostStatus = 'draft' | 'published';
export type SortOption = 'published_at' | '-published_at' | 'title' | '-title';




