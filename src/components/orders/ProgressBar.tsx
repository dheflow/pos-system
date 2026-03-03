import styles from './ProgressBar.module.scss';

interface ProgressBarProps {
  current: number;
  total: number;
}

export default function ProgressBar({ current, total }: ProgressBarProps) {
  const percentage = Math.round((current / total) * 100);

  return (
    <div className={styles.container}>
      <div className={styles.labels}>
        <span className={styles.label}>0%</span>
        <span className={styles.label}>{percentage}%</span>
        <span className={styles.label}>100%</span>
      </div>
      <div className={styles.track}>
        <div
          className={styles.fill}
          style={{ width: `${percentage}%` }}
        />
        <div
          className={styles.marker}
          style={{ left: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
