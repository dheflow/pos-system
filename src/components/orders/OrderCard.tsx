'use client';

import { useTransition } from 'react';
import StatusBadge from './StatusBadge';
import CircularTimer from './CircularTimer';
import styles from './OrderCard.module.scss';
import { FiMapPin, FiUsers, FiClock, FiUser } from 'react-icons/fi';
import { updateOrderStatus } from '@/actions/orders';
import { OrderStatus } from '@/types/order';

interface OrderItemUI {
  name: string;
  qty: number;
  price: number;
}

interface OrderUI {
  id: string;
  dbId: string;
  status: 'preparing' | 'ready' | 'pending';
  dbStatus: OrderStatus;
  type: string;
  tableOrRoom: string;
  guests: number | null;
  time: string;
  staff: string;
  workTime: string;
  workTimeProgress: number;
  items: OrderItemUI[];
  totalAmount: number;
}

interface OrderCardProps {
  order: OrderUI;
}

const actionConfig: Record<string, { label: string; className: string; nextStatus: OrderStatus }> = {
  pending: { label: 'Terima', className: 'btnPending', nextStatus: 'PREPARING' },
  preparing: { label: 'Tandai Siap', className: 'btnPreparing', nextStatus: 'READY' },
  ready: { label: 'Tandai Selesai', className: 'btnReady', nextStatus: 'COMPLETED' },
};

export default function OrderCard({ order }: OrderCardProps) {
  const [isPending, startTransition] = useTransition();
  const action = actionConfig[order.status];

  const handleStatusUpdate = () => {
    startTransition(async () => {
      await updateOrderStatus(order.dbId, action.nextStatus as OrderStatus);
    });
  };

  return (
    <div className={`${styles.card} ${isPending ? styles.updating : ''}`}>
      {/* Header */}
      <div className={styles.cardHeader}>
        <h3 className={styles.orderId}>{order.id}</h3>
        <StatusBadge status={order.status} />
      </div>

      {/* Details + Timer */}
      <div className={styles.detailsRow}>
        <div className={styles.details}>
          <div className={styles.detailItem}>
            <FiMapPin size={14} />
            <span>{order.tableOrRoom}</span>
          </div>
          {order.guests && (
            <div className={styles.detailItem}>
              <FiUsers size={14} />
              <span>Tamu {order.guests}</span>
            </div>
          )}
          <div className={styles.detailItem}>
            <FiClock size={14} />
            <span>Waktu {order.time}</span>
          </div>
          <div className={styles.detailItem}>
            <FiUser size={14} />
            <span>{order.staff}</span>
          </div>
        </div>
        <CircularTimer
          time={order.workTime}
          progress={order.workTimeProgress}
          status={order.status}
        />
      </div>

      {/* Items Table */}
      <div className={styles.itemsSection}>
        <div className={styles.itemsHeader}>
          <span>Pesanan</span>
          <span>Jumlah</span>
        </div>
        {order.items.map((item, idx) => (
          <div key={idx} className={styles.itemRow}>
            <div className={styles.itemInfo}>
              <span className={styles.itemName}>{item.name}</span>
              <span className={styles.itemQty}>Qty {item.qty}</span>
            </div>
            <span className={styles.itemPrice}>
              Rp{(item.price * item.qty).toLocaleString('id-ID')}
            </span>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className={styles.totalRow}>
        <span className={styles.totalLabel}>Total</span>
        <span className={styles.totalAmount}>
          Rp{order.totalAmount.toLocaleString('id-ID')}
        </span>
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <button
          className={`${styles.actionBtn} ${styles[action.className]}`}
          onClick={handleStatusUpdate}
          disabled={isPending}
        >
          {isPending ? 'Memproses...' : action.label}
        </button>
        <button className={styles.viewDetailsBtn}>Lihat Detail</button>
      </div>
    </div>
  );
}
