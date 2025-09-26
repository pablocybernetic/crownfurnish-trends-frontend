import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import PostForm from './PostForm';
import PostCard from './PostCard';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmDialog from '../common/ConfirmDialog';
import usePagination from '../../hooks/usePagination';
import useAuth from '../../hooks/useAuth';
import { ApiService, toApiError } from '../../services/api';
import { hasPermission } from '../../utils/helpers';
import type {
  ApiError,
  Category,
  PaginatedResponse,
  Post,
  PostFilters,
  Tag,
} from '../../types';

interface PostsResponse extends PaginatedResponse<Post> {}

type StatusFilter = 'all' | 'draft' | 'published';

const PostsList = () => {
  const { user, token, loading: authLoading } = useAuth();
  const pagination = usePagination();
  const {
    page,
    pageSize,
    totalPages,
    canGoNext,
    canGoPrevious,
    nextPage,
    previousPage,
    goToPage,
    reset,
    updateFromMeta,
  } = pagination;

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsMeta, setPostsMeta] = useState<PostsResponse['meta'] | null>(null);
  const [postsError, setPostsError] = useState<ApiError | null>(null);
  const [postsLoading, setPostsLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const canDeletePosts = hasPermission(user?.role ?? 'editor', 'admin');

  const loadTaxonomies = useCallback(async () => {
    try {
      const [categoriesData, tagsData] = await Promise.all([
        ApiService.fetchCategories(),
        ApiService.fetchTags(),
      ]);
      setCategories(categoriesData);
      setTags(tagsData);
    } catch (err) {
      console.error('Failed to load categories/tags', err);
    }
  }, []);

  useEffect(() => {
    if (authLoading || !token) {
      return;
    }

    void loadTaxonomies();
  }, [authLoading, loadTaxonomies, token]);

  const buildFilters = useCallback((): PostFilters => {
    const filters: PostFilters = {
      page,
      per_page: pageSize,
    };

    if (searchTerm.trim()) {
      filters.search = searchTerm.trim();
    }

    if (statusFilter !== 'all') {
      filters.status = statusFilter;
    }

    if (statusFilter !== 'published') {
      filters.include_drafts = true;
    }

    return filters;
  }, [page, pageSize, searchTerm, statusFilter]);

  const loadPosts = useCallback(async () => {
    if (authLoading || !token) {
      return;
    }

    setPostsLoading(true);
    setPostsError(null);

    try {
      const filters = buildFilters();
      const response = await ApiService.fetchPosts(filters);

      const nextPosts = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : [];

      setPosts(nextPosts);

      if (!Array.isArray(response)) {
        setPostsMeta(response.meta ?? null);
        if (response.meta) {
          updateFromMeta(response.meta);
        }
      } else {
        setPostsMeta(null);
      }
    } catch (err) {
      const apiError = toApiError(err);
      setPostsError(apiError);
      setPosts([]);
      setPostsMeta(null);
    } finally {
      setPostsLoading(false);
    }
  }, [authLoading, buildFilters, token, updateFromMeta]);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    void loadPosts();
  }, [authLoading, loadPosts]);

  const handleFilterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearchTerm(searchInput);
    goToPage(1);
  };

  const handleStatusChange = (event: FormEvent<HTMLSelectElement>) => {
    setStatusFilter(event.currentTarget.value as StatusFilter);
    goToPage(1);
  };

  const handleCreateNew = () => {
    setEditingPost(null);
    setShowForm(true);
    setFormError(null);
  };

  const handleEditPost = (post: Post) => {
    setEditingPost(post);
    setShowForm(true);
    setFormError(null);
  };

  const handleDeletePost = (post: Post) => {
    if (!canDeletePosts) {
      return;
    }

    setDeleteTarget(post);
    setDeleteError(null);
  };

  const closeDeleteDialog = () => {
    if (deletePending) {
      return;
    }

    setDeleteTarget(null);
    setDeleteError(null);
  };

  const confirmDeletePost = async () => {
    if (!deleteTarget) {
      return;
    }

    setDeletePending(true);
    setDeleteError(null);
    setFormError(null);

    try {
      await ApiService.deletePost(deleteTarget.slug);
      await loadPosts();
      setDeleteTarget(null);
    } catch (err) {
      const apiError = toApiError(err);
      setDeleteError(apiError.message);
      setFormError(apiError.message);
    } finally {
      setDeletePending(false);
    }
  };

  const handleSubmit = async ({ payload, postSlug }: { payload: FormData; postSlug?: string }) => {
    setSubmitting(true);
    setFormError(null);

    try {
      if (postSlug) {
        await ApiService.updatePost(postSlug, payload);
      } else {
        await ApiService.createPost(payload);
      }

      await loadPosts();
      setShowForm(false);
      setEditingPost(null);
    } catch (err) {
      const apiError = toApiError(err);
      setFormError(apiError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const clearForm = () => {
    setShowForm(false);
    setEditingPost(null);
    setFormError(null);
  };

  const paginationLabel = useMemo(() => {
    if (!postsMeta) {
      return null;
    }

    const { from, to, total } = postsMeta;
    return `Showing ${from ?? 0}-${to ?? 0} of ${total ?? 0}`;
  }, [postsMeta]);

  const isLoading = postsLoading || authLoading;

  return (
    <>
      <section className="posts-module">
      <header className="posts-module__header">
        <div>
          <h2>Posts</h2>
          <p>Manage published content, drafts, and metadata.</p>
        </div>
        <button type="button" onClick={handleCreateNew}>
          Create post
        </button>
      </header>

      <form className="posts-module__filters" onSubmit={handleFilterSubmit}>
        <label>
          <span>Search</span>
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by title or excerpt"
          />
        </label>

        <label>
          <span>Status</span>
          <select value={statusFilter} onChange={handleStatusChange}>
            <option value="all">All</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>

        <div className="posts-module__filters-actions">
          <button type="submit">Apply</button>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setSearchInput('');
              setSearchTerm('');
              setStatusFilter('all');
              reset();
              void loadPosts();
            }}
          >
            Reset
          </button>
        </div>
      </form>

      {formError && (
        <div className="posts-module__alert" role="alert">
          {formError}
        </div>
      )}

      {showForm && (
        <div className="posts-module__form">
          <PostForm
            post={editingPost}
            categories={categories}
            tags={tags}
            onSubmit={handleSubmit}
            onCancel={clearForm}
            submitting={submitting}
          />
        </div>
      )}

      {postsError && !isLoading && (
        <div className="posts-module__alert" role="alert">
          {postsError.message}
        </div>
      )}

      {isLoading && !posts.length ? (
        <LoadingSpinner message="Loading posts." />
      ) : (
        <div className="posts-module__list">
          {posts.length ? (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onEdit={handleEditPost}
                onDelete={canDeletePosts ? handleDeletePost : undefined}
              />
            ))
          ) : (
            <p className="posts-module__empty">No posts found for the current filters.</p>
          )}
        </div>
      )}

      {postsMeta && (
        <footer className="posts-module__pagination" aria-live="polite">
          {paginationLabel && <span>{paginationLabel}</span>}
          <div className="posts-module__pagination-controls">
            <button
              type="button"
              onClick={() => previousPage()}
              disabled={!canGoPrevious}
            >
              Previous
            </button>
            <span>Page {page} of {totalPages}</span>
            <button
              type="button"
              onClick={() => nextPage()}
              disabled={!canGoNext}
            >
              Next
            </button>
          </div>
        </footer>
      )}
    </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete post"
        description={
          <>
            <p>Are you sure you want to delete "{deleteTarget?.title}"?</p>
            <p>This action cannot be undone.</p>
          </>
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        tone="danger"
        busy={deletePending}
        errorMessage={deleteError}
        onConfirm={() => {
          void confirmDeletePost();
        }}
        onCancel={closeDeleteDialog}
      />
    </>
  );
};

export default PostsList;













