import styles from './CircularTimer.module.scss';

interface CircularTimerProps {
  time: string;
  progress: number; // 0-100
  status: 'preparing' | 'ready' | 'pending';
}

export default function CircularTimer({ time, progress, status }: CircularTimerProps) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className={styles.timerContainer}>
      <svg className={styles.svg} viewBox="0 0 100 100">
        {/* Background circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          className={styles.bgCircle}
        />
        {/* Progress circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          className={`${styles.progressCircle} ${styles[status]}`}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <div className={styles.timeText}>
        <span className={styles.timeValue}>{time}</span>
        <span className={styles.timeLabel}>Waktu kerja</span>
      </div>
    </div>
  );
}
