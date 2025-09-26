import { FormEvent, useEffect, useState } from 'react';
import type { Tag, TagPayload } from '../../types';
import { validateTag } from '../../utils/validators';

interface TagFormProps {
  tag?: Tag | null;
  submitting?: boolean;
  onSubmit: (input: { payload: TagPayload; tagSlug?: string }) => Promise<void> | void;
  onCancel?: () => void;
}

const TagForm = ({ tag, submitting = false, onSubmit, onCancel }: TagFormProps) => {
  const [name, setName] = useState(tag?.name ?? '');
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    setName(tag?.name ?? '');
    setErrors({});
  }, [tag]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: TagPayload = { name: name.trim() };
    const { isValid, errors: validationErrors } = validateTag(payload);

    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    await onSubmit({ payload, tagSlug: tag?.slug });
    setName('');
  };

  return (
    <form className="tag-form" onSubmit={handleSubmit} noValidate>
      <label>
        <span>Name</span>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        {errors.name && <small>{errors.name.join(' ')}</small>}
      </label>

      <div className="tag-form__actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving.' : tag ? 'Update tag' : 'Create tag'}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default TagForm;
