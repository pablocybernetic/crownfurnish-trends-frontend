import { useEffect, useId, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type ConfirmTone = 'default' | 'danger';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  busy?: boolean;
  errorMessage?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  busy = false,
  errorMessage,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) => {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, busy, onCancel]);

  if (!open) {
    return null;
  }

  const handleOverlayMouseDown = () => {
    if (busy) {
      return;
    }
    onCancel();
  };

  const handleDialogMouseDown = (event: MouseEvent) => {
    event.stopPropagation();
  };

  return createPortal(
    <div className="modal-overlay" role="presentation" onMouseDown={handleOverlayMouseDown}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onMouseDown={handleDialogMouseDown}
      >
        <header className="modal__header">
          <h2 id={titleId}>{title}</h2>
        </header>

        <div id={descriptionId} className="modal__body">
          {description}
        </div>

        {errorMessage && (
          <div className="modal__error" role="alert">
            {errorMessage}
          </div>
        )}

        <footer className="modal__actions">
          <button type="button" className="secondary" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={tone === 'danger' ? 'danger' : ''}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Working...' : confirmLabel}
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
};

export default ConfirmDialog;
