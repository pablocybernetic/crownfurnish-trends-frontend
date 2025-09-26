import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import type { Category, Post, PostPayload, Tag } from '../../types';
import { validatePost } from '../../utils/validators';

type PostFormSubmitPayload = PostPayload;

interface PostFormProps {
  post?: Post | null;
  categories: Category[];
  tags: Tag[];
  submitting?: boolean;
  onSubmit: (input: { payload: PostFormSubmitPayload; postSlug?: string }) => Promise<void> | void;
  onCancel?: () => void;
}

interface PostFormState {
  title: string;
  excerpt: string;
  body: string;
  product_link: string;
  image_banner: string;
  image_primary: string;
  status: 'draft' | 'published';
  category_id: number | null;
  tags: number[];
  meta: {
    title: string;
    description: string;
    canonical: string;
    jsonld: string;
  };
}

const buildInitialState = (post?: Post | null): PostFormState => ({
  title: post?.title ?? '',
  excerpt: post?.excerpt ?? '',
  body: post?.body ?? '',
  product_link: post?.product_link ?? '',
  image_banner: post?.image_banner ?? '',
  image_primary: post?.image_primary ?? '',
  status: post?.status ?? 'draft',
  category_id: post?.category?.id ?? null,
  tags: post?.tags?.map((tag) => tag.id) ?? [],
  meta: {
    title: post?.meta?.title ?? '',
    description: post?.meta?.description ?? '',
    canonical: post?.meta?.canonical ?? '',
    jsonld: post?.meta?.jsonld ?? '',
  },
});

const PostForm = ({ post, categories, tags, submitting = false, onSubmit, onCancel }: PostFormProps) => {
  const [formState, setFormState] = useState<PostFormState>(() => buildInitialState(post));
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const clearFieldError = useCallback((field: string) => {
    setErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }

      const { [field]: _removed, ...rest } = prev;
      return rest;
    });
  }, []);

  useEffect(() => {
    setFormState(buildInitialState(post));
    setErrors({});
  }, [post]);

  const orderedCategories = useMemo(() => {
    return [...categories].sort((a, b) => a.name.localeCompare(b.name));
  }, [categories]);

  const orderedTags = useMemo(() => {
    return [...tags].sort((a, b) => a.name.localeCompare(b.name));
  }, [tags]);

  const updateField = <K extends keyof PostFormState>(field: K, value: PostFormState[K]) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }));
    clearFieldError(String(field));
  };

  const updateMetaField = (field: keyof PostFormState['meta'], value: string) => {
    setFormState((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        [field]: value,
      },
    }));
    clearFieldError(`meta.${field}`);
  };

  const handleTagsChange = (event: FormEvent<HTMLSelectElement>) => {
    const selected = Array.from(event.currentTarget.selectedOptions).map((option) => Number(option.value));
    updateField('tags', selected);
  };

  const normaliseOptional = (value: string): string | null => {
    const trimmed = value.trim();
    return trimmed.length ? trimmed : null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: PostPayload = {
      title: formState.title.trim(),
      excerpt: formState.excerpt.trim(),
      body: formState.body,
      status: formState.status,
      category_id: formState.category_id ?? null,
      tags: formState.tags,
      product_link: normaliseOptional(formState.product_link),
      image_banner: normaliseOptional(formState.image_banner),
      image_primary: normaliseOptional(formState.image_primary),
    };

    const metaPayload: NonNullable<PostPayload['meta']> = {};
    const metaTitle = formState.meta.title.trim();
    if (metaTitle) {
      metaPayload.title = metaTitle;
    }

    const metaDescription = formState.meta.description.trim();
    if (metaDescription) {
      metaPayload.description = metaDescription;
    }

    const metaCanonical = formState.meta.canonical.trim();
    if (metaCanonical) {
      metaPayload.canonical = metaCanonical;
    }

    const metaJsonld = formState.meta.jsonld.trim();
    if (metaJsonld) {
      metaPayload.jsonld = metaJsonld;
    }

    if (Object.keys(metaPayload).length > 0) {
      payload.meta = metaPayload;
    }

    const { isValid, errors: validationErrors } = validatePost(payload);

    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    await onSubmit({ payload, postSlug: post?.slug });

    if (post) {
      setFormState(buildInitialState(post));
    } else {
      setFormState(buildInitialState(null));
    }
  };

  return (
    <form className="post-form" onSubmit={handleSubmit} noValidate>
      <div className="post-form__grid">
        <label>
          <span>Title</span>
          <input
            type="text"
            value={formState.title}
            onChange={(event) => updateField('title', event.target.value)}
            required
          />
          {errors.title && <small>{errors.title.join(' ')}</small>}
        </label>

        <label>
          <span>Excerpt</span>
          <textarea
            value={formState.excerpt}
            onChange={(event) => updateField('excerpt', event.target.value)}
            rows={3}
            required
          />
          {errors.excerpt && <small>{errors.excerpt.join(' ')}</small>}
        </label>

        <label className="post-form__full">
          <span>Body</span>
          <textarea
            value={formState.body}
            onChange={(event) => updateField('body', event.target.value)}
            rows={8}
            required
          />
          {errors.body && <small>{errors.body.join(' ')}</small>}
        </label>

        <label>
          <span>Status</span>
          <select
            value={formState.status}
            onChange={(event) => updateField('status', event.target.value as PostFormState['status'])}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>

        <label>
          <span>Category</span>
          <select
            value={formState.category_id ?? ''}
            onChange={(event) => {
              const value = event.target.value;
              updateField('category_id', value ? Number(value) : null);
            }}
          >
            <option value="">Unassigned</option>
            {orderedCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Tags</span>
          <select
            multiple
            value={formState.tags.map(String)}
            onChange={handleTagsChange}
            size={Math.min(6, Math.max(3, orderedTags.length))}
          >
            {orderedTags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {tag.name}
              </option>
            ))}
          </select>
        </label>

        <label className="post-form__full">
          <span>Product link</span>
          <input
            type="url"
            value={formState.product_link}
            onChange={(event) => updateField('product_link', event.target.value)}
            placeholder="https://crownfurnish.com/products/example"
          />
          {errors.product_link && <small>{errors.product_link.join(' ')}</small>}
        </label>

        <label className="post-form__full">
          <span>Banner image</span>
          <input
            type="text"
            value={formState.image_banner}
            onChange={(event) => updateField('image_banner', event.target.value)}
            placeholder="/storage/banners/example.jpg"
          />
          {errors.image_banner && <small>{errors.image_banner.join(' ')}</small>}
        </label>

        <label className="post-form__full">
          <span>Primary image</span>
          <input
            type="text"
            value={formState.
image_primary}            onChange={(event) => updateField('image_primary', event.target.value)}
            placeholder="/storage/posts/example.jpg"
          />
          {errors.image_primary && <small>{errors.image_primary.join(' ')}</small>}
        </label>

        <fieldset className="post-form__full">
          <legend>Meta</legend>

          <label>
            <span>Meta title</span>
            <input
              type="text"
              value={formState.meta.title}
              onChange={(event) => updateMetaField('title', event.target.value)}
            />
            {errors['meta.title'] && <small>{errors['meta.title'].join(' ')}</small>}
          </label>

          <label>
            <span>Meta description</span>
            <textarea
              value={formState.meta.description}
              onChange={(event) => updateMetaField('description', event.target.value)}
              rows={3}
            />
            {errors['meta.description'] && <small>{errors['meta.description'].join(' ')}</small>}
          </label>

          <label>
            <span>Meta canonical URL</span>
            <input
              type="url"
              value={formState.meta.canonical}
              onChange={(event) => updateMetaField('canonical', event.target.value)}
              placeholder="https://crownfurnish.com/blog/example-post"
            />
            {errors['meta.canonical'] && <small>{errors['meta.canonical'].join(' ')}</small>}
          </label>

          <label className="post-form__full">
            <span>Meta JSON-LD</span>
            <textarea
              value={formState.meta.jsonld}
              onChange={(event) => updateMetaField('jsonld', event.target.value)}
              rows={4}
              placeholder='{"@type": "Article", ...}'
            />
            {errors['meta.jsonld'] && <small>{errors['meta.jsonld'].join(' ')}</small>}
          </label>
        </fieldset>
      </div>

      <div className="post-form__actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : post ? 'Update Post' : 'Create Post'}
        </button>
        {onCancel && (
          <button type="button" className="post-form__cancel" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
      </div>
    </form>
    // export default PostForm;

  );
};

export default PostForm;