// src/utils/constants.ts

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'https://api.trends.crownfurnish.com',
  FRONTEND_URL: import.meta.env.VITE_FRONTEND_URL || 'https://trends.crownfurnish.com',
  TIMEOUT: 10000, // 10 seconds
} as const;

export const APP_CONFIG = {
  NAME: import.meta.env.VITE_APP_NAME || 'CrownFurnish Trends',
  VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
} as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 15,
  MAX_PAGE_SIZE: 50,
  MIN_PAGE_SIZE: 5,
} as const;

export const ROLES = {
  ADMIN: 'admin',
  EDITOR: 'editor',
} as const;

export const POST_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
} as const;

export const SORT_OPTIONS = {
  PUBLISHED_ASC: 'published_at',
  PUBLISHED_DESC: '-published_at',
  TITLE_ASC: 'title',
  TITLE_DESC: '-title',
} as const;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error occurred. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access forbidden. Please check your permissions.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'Server error occurred. Please try again later.',
  UNKNOWN_ERROR: 'An unexpected error occurred.',
} as const;

export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  POST_CREATED: 'Post created successfully',
  POST_UPDATED: 'Post updated successfully',
  POST_DELETED: 'Post deleted successfully',
  CATEGORY_CREATED: 'Category created successfully',
  CATEGORY_UPDATED: 'Category updated successfully',
  CATEGORY_DELETED: 'Category deleted successfully',
  TAG_CREATED: 'Tag created successfully',
  TAG_UPDATED: 'Tag updated successfully',
  TAG_DELETED: 'Tag deleted successfully',
} as const;

export const DEMO_ACCOUNTS = {
  ADMIN: {
    email: 'admin@crownfurnish.com',
    password: 'ChangeMe123!',
    role: 'admin' as const,
  },
  EDITOR: {
    email: 'editor@crownfurnish.com',
    password: 'ChangeMe123!',
    role: 'editor' as const,
  },
} as const;

export const LOCAL_STORAGE_KEYS = {
  AUTH_TOKEN: 'crownfurnish_auth_token',
  USER_DATA: 'crownfurnish_user_data',
  THEME: 'crownfurnish_theme',
} as const;

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  POSTS: '/posts',
  CATEGORIES: '/categories',
  TAGS: '/tags',
  PROFILE: '/profile',
  POST_DETAIL: '/post/:slug',
} as const;

export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
} as const;
