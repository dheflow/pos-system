'use client';

import { useTransition } from 'react';
import { FiUsers } from 'react-icons/fi';
import { updateTableStatus } from '@/actions/tables';
import { TableStatus } from '@/generated/prisma/client';
import styles from './TableCard.module.scss';

interface TableCardProps {
  table: {
    id: string;
    number: number;
    capacity: number;
    status: TableStatus;
  };
}

const statusConfig: Record<TableStatus, { label: string; className: string }> = {
  AVAILABLE: { label: 'Tersedia', className: 'available' },
  OCCUPIED: { label: 'Terisi', className: 'occupied' },
  RESERVED: { label: 'Dipesan', className: 'reserved' },
  MAINTENANCE: { label: 'Maintenance', className: 'maintenance' },
};

const nextStatus: Record<TableStatus, TableStatus> = {
  AVAILABLE: 'OCCUPIED',
  OCCUPIED: 'AVAILABLE',
  RESERVED: 'OCCUPIED',
  MAINTENANCE: 'AVAILABLE',
};

export default function TableCard({ table }: TableCardProps) {
  const [isPending, startTransition] = useTransition();
  const config = statusConfig[table.status];

  const handleClick = () => {
    startTransition(async () => {
      await updateTableStatus(table.id, nextStatus[table.status]);
    });
  };

  return (
    <button
      className={`${styles.card} ${styles[config.className]} ${isPending ? styles.updating : ''}`}
      onClick={handleClick}
      disabled={isPending}
    >
      <span className={styles.tableNumber}>{String(table.number).padStart(2, '0')}</span>
      <div className={styles.tableInfo}>
        <div className={styles.capacity}>
          <FiUsers size={13} />
          <span>{table.capacity} Kursi</span>
        </div>
        <span className={`${styles.statusBadge} ${styles[`badge${config.className}`]}`}>
          {isPending ? '...' : config.label}
        </span>
      </div>
    </button>
  );
}
