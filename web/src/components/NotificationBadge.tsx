import * as styles from './notificationBadge.css';

interface NotificationBadgeProps {
  show: boolean;
}

export function NotificationBadge({ show }: NotificationBadgeProps) {
  if (!show) return null;

  return (
    <span className={styles.badge} data-testid="notification-badge" />
  );
}
