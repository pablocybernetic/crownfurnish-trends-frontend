import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';
import { API_CONFIG, ERROR_MESSAGES } from '../utils/constants';
import {
  ApiError,
  ApiResponse,
  AuthSuccessPayload,
  Category,
  CategoryPayload,
  LoginCredentials,
  PaginatedResponse,
  Post,
  PostFilters,
  PostPayload,
  PostTagPayload,
  PostUpdatePayload,
  Tag,
  TagPayload,
  UploadResponse,
  User,
} from '../types';

interface LaravelPaginatedResponse<T> extends PaginatedResponse<T> {
  message?: string;
}

type LaravelResponse<T> = ApiResponse<T> | T;

type ErrorBody = {
  message?: string;
  errors?: Record<string, string[]>;
};

export const AUTH_LOGOUT_EVENT = 'auth:logout';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    Accept: 'application/json',
  },
});

let bearerToken: string | null = null;

const setAuthHeader = (token: string | null) => {
  bearerToken = token;

  if (token) {
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common.Authorization;
  }
};

type ResponseInterceptorError = AxiosError<ErrorBody>;

apiClient.interceptors.response.use(
  (response) => response,
  (error: ResponseInterceptorError) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? '';
      if (!requestUrl.includes('/api/login')) {
        setAuthHeader(null);
        window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT));
      }
    }

    return Promise.reject(error);
  },
);

const defaultMessageForStatus = (status?: number): string => {
  switch (status) {
    case 400:
      return ERROR_MESSAGES.VALIDATION_ERROR;
    case 401:
      return ERROR_MESSAGES.UNAUTHORIZED;
    case 403:
      return ERROR_MESSAGES.FORBIDDEN;
    case 404:
      return ERROR_MESSAGES.NOT_FOUND;
    case 422:
      return ERROR_MESSAGES.VALIDATION_ERROR;
    case 500:
      return ERROR_MESSAGES.SERVER_ERROR;
    default:
      return ERROR_MESSAGES.UNKNOWN_ERROR;
  }
};

export const toApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError<ErrorBody>(error)) {
    const { response } = error;
    const status = response?.status ?? 0;
    const data = response?.data;

    return {
      message: data?.message || defaultMessageForStatus(status),
      status,
      errors: data?.errors,
    };
  }

  return {
    message: ERROR_MESSAGES.UNKNOWN_ERROR,
    status: 0,
  };
};

const unwrapData = <T>(payload: LaravelResponse<T>): T => {
  if (!payload) {
    throw new Error('Empty response payload.');
  }

  if (typeof payload === 'object') {
    const apiPayload = payload as ApiResponse<T> & { meta?: unknown; links?: unknown };

    if ('meta' in apiPayload || 'links' in apiPayload) {
      return payload as T;
    }

    if ('data' in apiPayload && apiPayload.data !== undefined) {
      return apiPayload.data as T;
    }

    if ('user' in apiPayload && apiPayload.user !== undefined) {
      return apiPayload.user as T;
    }
  }

  return payload as T;
};

const sanitiseParams = (params: PostFilters = {}): Record<string, string | number | boolean> => {
  return Object.keys(params).reduce<Record<string, string | number | boolean>>((acc, key) => {
    const value = params[key as keyof PostFilters];

    if (value === undefined || value === null) {
      return acc;
    }

    acc[key] = value as string | number | boolean;
    return acc;
  }, {});
};

const isFormData = (value: unknown): value is FormData => {
  return typeof FormData !== 'undefined' && value instanceof FormData;
};

const configForPayload = (payload: unknown): AxiosRequestConfig | undefined => {
  if (!isFormData(payload)) {
    return undefined;
  }

  return {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  };
};

export const ApiService = {
  client: apiClient,

  setAuthToken(token: string | null) {
    setAuthHeader(token);
  },

  getAuthToken(): string | null {
    return bearerToken;
  },

  async login(credentials: LoginCredentials): Promise<AuthSuccessPayload> {
    try {
      const { data } = await apiClient.post<ApiResponse<AuthSuccessPayload>>('/api/login', credentials);
      const payload = unwrapData<AuthSuccessPayload>(data);
      setAuthHeader(payload.token);
      return payload;
    } catch (error) {
      throw toApiError(error);
    }
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/api/logout');
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.status && apiError.status >= 500) {
        throw apiError;
      }
    } finally {
      setAuthHeader(null);
    }
  },

  async getCurrentUser(): Promise<User> {
    try {
      const { data } = await apiClient.get<ApiResponse<User>>('/api/me');
      return unwrapData<User>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async fetchPosts(filters: PostFilters = {}): Promise<PaginatedResponse<Post> | Post[]> {
    try {
      const params = sanitiseParams(filters);
      const { data } = await apiClient.get<LaravelResponse<PaginatedResponse<Post>>>('/api/posts', { params });
      return unwrapData<PaginatedResponse<Post> | Post[]>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async fetchPost(slug: string): Promise<Post> {
    try {
      const { data } = await apiClient.get<LaravelResponse<Post>>(`/api/posts/${slug}`);
      return unwrapData<Post>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async createPost(payload: PostPayload | FormData): Promise<Post> {
    try {
      const config = configForPayload(payload);
      const { data } = await apiClient.post<ApiResponse<Post>>('/api/posts', payload, config);
      return unwrapData<Post>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async updatePost(slug: string, payload: PostUpdatePayload | FormData): Promise<Post> {
    try {
      const config = configForPayload(payload);
      const { data } = await apiClient.put<ApiResponse<Post>>(`/api/posts/${slug}`, payload, config);
      return unwrapData<Post>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async deletePost(slug: string): Promise<void> {
    try {
      await apiClient.delete<ApiResponse<void>>(`/api/posts/${slug}`);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async uploadPostMedia(payload: FormData): Promise<UploadResponse> {
    try {
      const config = configForPayload(payload);
      const { data } = await apiClient.post<ApiResponse<UploadResponse>>('/api/uploads', payload, config);
      return unwrapData<UploadResponse>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async syncPostTags(id: number, payload: PostTagPayload): Promise<Post> {
    try {
      const { data } = await apiClient.post<ApiResponse<Post>>(`/api/posts/${id}/tags`, payload);
      return unwrapData<Post>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async fetchCategories(): Promise<Category[]> {
    try {
      const { data } = await apiClient.get<LaravelResponse<Category[]>>('/api/categories');
      return unwrapData<Category[]>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async createCategory(payload: CategoryPayload): Promise<Category> {
    try {
      const { data } = await apiClient.post<ApiResponse<Category>>('/api/categories', payload);
      return unwrapData<Category>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async updateCategory(id: number, payload: CategoryPayload): Promise<Category> {
    try {
      const { data } = await apiClient.put<ApiResponse<Category>>(`/api/categories/${id}`, payload);
      return unwrapData<Category>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async deleteCategory(id: number): Promise<void> {
    try {
      await apiClient.delete<ApiResponse<void>>(`/api/categories/${id}`);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async fetchTags(): Promise<Tag[]> {
    try {
      const { data } = await apiClient.get<LaravelResponse<Tag[]>>('/api/tags');
      return unwrapData<Tag[]>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async createTag(payload: TagPayload): Promise<Tag> {
    try {
      const { data } = await apiClient.post<ApiResponse<Tag>>('/api/tags', payload);
      return unwrapData<Tag>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async updateTag(slug: string, payload: TagPayload): Promise<Tag> {
    try {
      const { data } = await apiClient.put<ApiResponse<Tag>>(`/api/tags/${slug}`, payload);
      return unwrapData<Tag>(data);
    } catch (error) {
      throw toApiError(error);
    }
  },

  async deleteTag(slug: string): Promise<void> {
    try {
      await apiClient.delete<ApiResponse<void>>(`/api/tags/${slug}`);
    } catch (error) {
      throw toApiError(error);
    }
  },
};

export type { AxiosError };

export default apiClient;


















