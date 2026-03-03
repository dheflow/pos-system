'use client';

import { useTransition } from 'react';
import { FiUsers, FiDollarSign, FiMapPin } from 'react-icons/fi';
import { updateVIPRoomStatus } from '@/actions/viprooms';
import { VIPRoomStatus } from '@/generated/prisma/client';
import styles from './VIPRoomCard.module.scss';

interface VIPRoomCardProps {
  room: {
    id: string;
    name: string;
    capacity: number;
    pricePerHour: number;
    status: VIPRoomStatus;
    description: string | null;
  };
}

const statusConfig: Record<VIPRoomStatus, { label: string; className: string; nextStatus: VIPRoomStatus }> = {
  AVAILABLE: { label: 'Tersedia', className: 'available', nextStatus: 'OCCUPIED' },
  OCCUPIED: { label: 'Terisi', className: 'occupied', nextStatus: 'AVAILABLE' },
  RESERVED: { label: 'Dipesan', className: 'reserved', nextStatus: 'OCCUPIED' },
  MAINTENANCE: { label: 'Maintenance', className: 'maintenance', nextStatus: 'AVAILABLE' },
};

export default function VIPRoomCard({ room }: VIPRoomCardProps) {
  const [isPending, startTransition] = useTransition();
  const config = statusConfig[room.status];

  const handleStatusChange = () => {
    startTransition(async () => {
      await updateVIPRoomStatus(room.id, config.nextStatus);
    });
  };

  return (
    <div className={`${styles.card} ${styles[config.className]} ${isPending ? styles.updating : ''}`}>
      {/* Header */}
      <div className={styles.cardHeader}>
        <div className={styles.roomIcon}>👑</div>
        <span className={`${styles.statusBadge} ${styles[`badge${config.className}`]}`}>
          {config.label}
        </span>
      </div>

      {/* Name */}
      <h3 className={styles.roomName}>{room.name}</h3>

      {/* Description */}
      {room.description && (
        <p className={styles.roomDesc}>{room.description}</p>
      )}

      {/* Details */}
      <div className={styles.details}>
        <div className={styles.detailItem}>
          <FiUsers size={14} />
          <span>Kapasitas {room.capacity} orang</span>
        </div>
        <div className={styles.detailItem}>
          <FiDollarSign size={14} />
          <span>Rp{room.pricePerHour.toLocaleString('id-ID')}/jam</span>
        </div>
      </div>

      {/* Action */}
      <button
        className={`${styles.actionBtn} ${styles[`btn${config.className}`]}`}
        onClick={handleStatusChange}
        disabled={isPending}
      >
        {isPending ? 'Memproses...' : room.status === 'AVAILABLE' ? 'Gunakan' : room.status === 'OCCUPIED' ? 'Bebaskan' : 'Ubah Status'}
      </button>
    </div>
  );
}
