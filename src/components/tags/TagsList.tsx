import { useCallback, useEffect, useMemo, useState } from 'react';
import TagForm from './TagForm';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmDialog from '../common/ConfirmDialog';
import useAuth from '../../hooks/useAuth';
import { ApiService, toApiError } from '../../services/api';
import { hasPermission } from '../../utils/helpers';
import type { Tag, TagPayload } from '../../types';

const TagsList = () => {
  const { user } = useAuth();
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [selectedTag, setSelectedTag] = useState<Tag | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Tag | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const canDelete = hasPermission(user?.role ?? 'editor', 'admin');

  const fetchTags = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await ApiService.fetchTags();
      setTags(data);
    } catch (err) {
      const apiError = toApiError(err);
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTags();
  }, [fetchTags]);

  const openCreateForm = () => {
    setSelectedTag(null);
    setFormVisible(true);
  };

  const openEditForm = (tag: Tag) => {
    setSelectedTag(tag);
    setFormVisible(true);
  };

  const handleSubmit = async ({ payload, tagSlug }: { payload: TagPayload; tagSlug?: string }) => {
    setSubmitting(true);

    try {
      if (tagSlug) {
        await ApiService.updateTag(tagSlug, payload);
      } else {
        await ApiService.createTag(payload);
      }

      await fetchTags();
      setFormVisible(false);
      setSelectedTag(null);
    } catch (err) {
      const apiError = toApiError(err);
      setError(apiError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const requestDelete = (tag: Tag) => {
    if (!canDelete) {
      return;
    }

    setDeleteTarget(tag);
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
      await ApiService.deleteTag(deleteTarget.slug);
      await fetchTags();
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
    const totalPublishedPosts = tags.reduce((sum, tag) => sum + (tag.publishedPosts ?? 0), 0);
    return `${tags.length} tags, ${totalPublishedPosts} posts tagged`;
  }, [tags]);

  return (
    <>
      <section className="tags-module">
        <header className="tags-module__header">
          <div>
            <h2>Tags</h2>
            <p>{usageSummary}</p>
          </div>
          <button type="button" onClick={openCreateForm}>
            New tag
          </button>
        </header>

        {error && (
          <div className="tags-module__alert" role="alert">
            {error}
          </div>
        )}

        {formVisible && (
          <div className="tags-module__form">
            <TagForm
              tag={selectedTag}
              onSubmit={handleSubmit}
              onCancel={() => {
                setFormVisible(false);
                setSelectedTag(null);
              }}
              submitting={submitting}
            />
          </div>
        )}

        {loading ? (
          <LoadingSpinner message="Loading tags." />
        ) : (
          <ul className="tags-module__list">
            {tags.map((tag) => (
              <li key={tag.slug} className="tags-module__item">
                <div>
                  <strong>{tag.name}</strong>
                  {typeof tag.publishedPosts === 'number' && (
                    <span className="tags-module__count">{tag.publishedPosts} published</span>
                  )}
                </div>
                <div className="tags-module__actions">
                  <button type="button" onClick={() => openEditForm(tag)}>
                    Edit
                  </button>
                  {canDelete && (
                    <button type="button" className="danger" onClick={() => requestDelete(tag)}>
                      Delete
                    </button>
                  )}
                </div>
              </li>
            ))}
            {!tags.length && <li className="tags-module__empty">No tags yet.</li>}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete tag"
        description={
          <>
            <p>Remove "{deleteTarget?.name}"?</p>
            <p>This removes the tag from any associated posts.</p>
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

export default TagsList;






