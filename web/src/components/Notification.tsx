import { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../utils/cn';
import type { Notification as NotificationType } from '../contexts/NotificationContext';
import * as styles from './notification.css';

interface NotificationProps {
  notification: NotificationType;
  onClose: () => void;
  duration?: number;
}

export function Notification({
  notification,
  onClose,
  duration = 3000,
}: NotificationProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const typeClass = {
    success: styles.notificationSuccess,
    error: styles.notificationError,
    info: styles.notificationInfo,
  }[notification.type];

  const handleClick = () => {
    if (notification.onClick) {
      notification.onClick();
      onClose();
    }
  };

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        styles.notification,
        typeClass,
        notification.onClick && styles.notificationClickable
      )}
      data-testid={`notification-${notification.type}`}
      data-notification-id={notification.id}
      onClick={handleClick}
      style={{ cursor: notification.onClick ? 'pointer' : 'default' }}
    >
      <span className={styles.notificationMessage}>{notification.message}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className={styles.notificationClose}
        aria-label="Close notification"
        data-testid="notification-close"
      >
        <X size={16} />
      </button>
    </div>
  );
}
