import type { FC } from 'react';

interface LoadingSpinnerProps {
  message?: string;
  size?: number;
}

const LoadingSpinner: FC<LoadingSpinnerProps> = ({ message = 'Loading…', size = 32 }) => {
  return (
    <div className="loading-spinner" role="status" aria-live="polite">
      <span
        className="loading-spinner__circle"
        style={{ width: size, height: size }}
      />
      {message && <span className="loading-spinner__message">{message}</span>}
    </div>
  );
};

export default LoadingSpinner;

