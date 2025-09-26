import { POST_STATUS } from './constants';
import { isValidEmail } from './helpers';
import type {
  CategoryPayload,
  LoginCredentials,
  PostPayload,
  TagPayload,
} from '../types';

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string[]>;
}

const addError = (errors: Record<string, string[]>, field: string, message: string) => {
  if (!errors[field]) {
    errors[field] = [];
  }

  errors[field].push(message);
};

const isValidAssetPath = (value: string): boolean => /^https?:\/\//i.test(value) || value.startsWith('/');

const isEmpty = (value: unknown): boolean => {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === 'string') {
    return value.trim().length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
};

export const validateLogin = (credentials: LoginCredentials): ValidationResult => {
  const errors: Record<string, string[]> = {};

  if (isEmpty(credentials.email)) {
    addError(errors, 'email', 'Email is required.');
  } else if (!isValidEmail(credentials.email)) {
    addError(errors, 'email', 'Enter a valid email address.');
  }

  if (isEmpty(credentials.password)) {
    addError(errors, 'password', 'Password is required.');
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validatePost = (payload: PostPayload): ValidationResult => {
  const errors: Record<string, string[]> = {};

  if (isEmpty(payload.title)) {
    addError(errors, 'title', 'Title is required.');
  }

  if (isEmpty(payload.excerpt)) {
    addError(errors, 'excerpt', 'Excerpt is required.');
  }

  if (isEmpty(payload.body)) {
    addError(errors, 'body', 'Body content is required.');
  }

  if (payload.status && !Object.values(POST_STATUS).includes(payload.status)) {
    addError(errors, 'status', 'Status must be either "draft" or "published".');
  }

  const productLink = typeof payload.product_link === 'string' ? payload.product_link.trim() : payload.product_link ?? '';
  if (productLink && !/^https?:\/\//i.test(productLink)) {
    addError(errors, 'product_link', 'Product link must be a valid http(s) URL.');
  }

  const bannerPath = typeof payload.image_banner === 'string' ? payload.image_banner.trim() : payload.image_banner ?? '';
  if (bannerPath && !isValidAssetPath(bannerPath)) {
    addError(errors, 'image_banner', 'Banner image must be an absolute URL or start with /.');
  }

  const primaryPath = typeof payload.image_primary === 'string' ? payload.image_primary.trim() : payload.image_primary ?? '';
  if (primaryPath && !isValidAssetPath(primaryPath)) {
    addError(errors, 'image_primary', 'Primary image must be an absolute URL or start with /.');
  }

  if (payload.meta) {
    if (payload.meta.canonical && !/^https?:\/\//i.test(payload.meta.canonical)) {
      addError(errors, 'meta.canonical', 'Canonical URL must be a valid http(s) URL.');
    }

    if (payload.meta.jsonld) {
      try {
        JSON.parse(payload.meta.jsonld);
      } catch (error) {
        addError(errors, 'meta.jsonld', 'JSON-LD must be valid JSON.');
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateCategory = (payload: CategoryPayload): ValidationResult => {
  const errors: Record<string, string[]> = {};

  if (isEmpty(payload.name)) {
    addError(errors, 'name', 'Category name is required.');
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateTag = (payload: TagPayload): ValidationResult => {
  const errors: Record<string, string[]> = {};

  if (isEmpty(payload.name)) {
    addError(errors, 'name', 'Tag name is required.');
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
