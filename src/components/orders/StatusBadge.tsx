import styles from './StatusBadge.module.scss';

type StatusType = 'preparing' | 'ready' | 'pending';

interface StatusBadgeProps {
  status: StatusType;
}

const statusLabels: Record<StatusType, string> = {
  preparing: 'Diproses',
  ready: 'Siap',
  pending: 'Menunggu',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
