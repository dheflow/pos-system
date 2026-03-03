import { ReactNode } from 'react';
import styles from './StatCard.module.scss';

interface StatCardProps {
  icon: ReactNode;
  value: string | number;
  label: string;
  children?: ReactNode;
  variant?: 'default' | 'highlight';
}

export default function StatCard({ icon, value, label, children, variant = 'default' }: StatCardProps) {
  return (
    <div className={`${styles.card} ${variant === 'highlight' ? styles.highlight : ''}`}>
      {variant === 'default' ? (
        <>
          <div className={styles.iconWrapper}>{icon}</div>
          <div className={styles.content}>
            <span className={styles.value}>{value}</span>
            <span className={styles.label}>{label}</span>
          </div>
        </>
      ) : (
        <div className={styles.highlightContent}>
          <div className={styles.highlightTop}>
            <span className={styles.highlightLabel}>{label}</span>
            <span className={styles.highlightValue}>{value}</span>
          </div>
          {children}
        </div>
      )}
    </div>
  );
}
