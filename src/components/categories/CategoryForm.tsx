import { FormEvent, useEffect, useState } from 'react';
import type { Category, CategoryPayload } from '../../types';
import { validateCategory } from '../../utils/validators';

interface CategoryFormProps {
  category?: Category | null;
  submitting?: boolean;
  onSubmit: (input: { payload: CategoryPayload; categoryId?: number }) => Promise<void> | void;
  onCancel?: () => void;
}

const CategoryForm = ({ category, submitting = false, onSubmit, onCancel }: CategoryFormProps) => {
  const [name, setName] = useState(category?.name ?? '');
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    setName(category?.name ?? '');
    setErrors({});
  }, [category]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: CategoryPayload = { name: name.trim() };
    const { isValid, errors: validationErrors } = validateCategory(payload);

    if (!isValid) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    await onSubmit({ payload, categoryId: category?.id });
    setName('');
  };

  return (
    <form className="category-form" onSubmit={handleSubmit} noValidate>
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

      <div className="category-form__actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : category ? 'Update category' : 'Create category'}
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

export default CategoryForm;

