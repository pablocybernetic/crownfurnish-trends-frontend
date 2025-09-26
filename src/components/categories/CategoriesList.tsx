import { useCallback, useEffect, useMemo, useState } from 'react';
import CategoryForm from './CategoryForm';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmDialog from '../common/ConfirmDialog';
import useAuth from '../../hooks/useAuth';
import { ApiService, toApiError } from '../../services/api';
import { hasPermission } from '../../utils/helpers';
import type { Category, CategoryPayload } from '../../types';

const CategoriesList = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const canDelete = hasPermission(user?.role ?? 'editor', 'admin');

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await ApiService.fetchCategories();
      setCategories(data);
    } catch (err) {
      const apiError = toApiError(err);
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const openCreateForm = () => {
    setSelectedCategory(null);
    setFormVisible(true);
  };

  const openEditForm = (category: Category) => {
    setSelectedCategory(category);
    setFormVisible(true);
  };

  const handleSubmit = async ({ payload, categoryId }: { payload: CategoryPayload; categoryId?: number }) => {
    setSubmitting(true);

    try {
      if (categoryId) {
        await ApiService.updateCategory(categoryId, payload);
      } else {
        await ApiService.createCategory(payload);
      }

      await fetchCategories();
      setFormVisible(false);
      setSelectedCategory(null);
    } catch (err) {
      const apiError = toApiError(err);
      setError(apiError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const requestDelete = (category: Category) => {
    if (!canDelete) {
      return;
    }

    setDeleteTarget(category);
    setDeleteError(null);
  };

  const closeDeleteDialog = () => {
    if (deletePending) {
      return;
    }

    setDeleteTarget(null);
    setDeleteError(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    setDeletePending(true);
    setDeleteError(null);

    try {
      await ApiService.deleteCategory(deleteTarget.id);
      await fetchCategories();
      setDeleteTarget(null);
    } catch (err) {
      const apiError = toApiError(err);
      setDeleteError(apiError.message);
      setError(apiError.message);
    } finally {
      setDeletePending(false);
    }
  };
  const usageSummary = useMemo(() => {
    const totalPublishedPosts = categories.reduce((sum, category) => sum + (category.publishedPosts ?? 0), 0);
    return `${categories.length} categories, ${totalPublishedPosts} posts assigned`;
  }, [categories]);

  return (
    <>
      <section className="categories-module">
      <header className="categories-module__header">
        <div>
          <h2>Categories</h2>
          <p>{usageSummary}</p>
        </div>
        <button type="button" onClick={openCreateForm}>
          New category
        </button>
      </header>

      {error && (
        <div className="categories-module__alert" role="alert">
          {error}
        </div>
      )}

      {formVisible && (
        <div className="categories-module__form">
          <CategoryForm
            category={selectedCategory}
            onSubmit={handleSubmit}
            onCancel={() => {
              setFormVisible(false);
              setSelectedCategory(null);
            }}
            submitting={submitting}
          />
        </div>
      )}

      {loading ? (
        <LoadingSpinner message="Loading categories.." />
      ) : (
        <ul className="categories-module__list">
          {categories.map((category) => (
            <li key={category.id} className="categories-module__item">
              <div>
                <strong>{category.name}</strong>
                {typeof category.publishedPosts === 'number' && (
                  <span className="categories-module__count">{category.publishedPosts} published</span>
                )}
              </div>
              <div className="categories-module__actions">
                <button type="button" onClick={() => openEditForm(category)}>
                  Edit
                </button>
                {canDelete && (
                  <button type="button" className="danger" onClick={() => requestDelete(category)}>
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
          {!categories.length && <li className="categories-module__empty">No categories yet.</li>}
        </ul>
      )}
    </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete category"
        description={
          <>
            <p>Delete "{deleteTarget?.name}"?</p>
            <p>Posts will become uncategorised.</p>
          </>
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        tone="danger"
        busy={deletePending}
        errorMessage={deleteError}
        onConfirm={() => {
          void confirmDelete();
        }}
        onCancel={closeDeleteDialog}
      />
    </>
  );
};

export default CategoriesList;







