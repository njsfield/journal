import { useEffect } from 'react';
import { cn } from '../utils/cn';
import * as styles from '../ui/toast.css';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, type, onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div
      id="toast"
      data-testid="toast"
      role="alert"
      aria-live="polite"
      className={cn(
        styles.toast,
        type === 'success' ? styles.toastSuccess : styles.toastError
      )}
    >
      <span>{message}</span>
      <button
        onClick={onClose}
        className={styles.toastClose}
        aria-label="Close"
        data-testid="toast-close"
      >
        ×
      </button>
    </div>
  );
}
