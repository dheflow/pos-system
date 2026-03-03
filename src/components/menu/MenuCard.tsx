'use client';

import { useTransition } from 'react';
import { FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import { toggleMenuAvailability } from '@/actions/menu';
import styles from './MenuCard.module.scss';

interface MenuCardProps {
  item: {
    id: string;
    name: string;
    price: number;
    category: string;
    available: boolean;
  };
}

export default function MenuCard({ item }: MenuCardProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      await toggleMenuAvailability(item.id);
    });
  };

  return (
    <div className={`${styles.card} ${!item.available ? styles.unavailable : ''} ${isPending ? styles.updating : ''}`}>
      <div className={styles.cardTop}>
        <div className={styles.categoryBadge}>{item.category}</div>
        <button
          className={`${styles.toggleBtn} ${item.available ? styles.toggleOn : styles.toggleOff}`}
          onClick={handleToggle}
          disabled={isPending}
          aria-label={item.available ? 'Nonaktifkan' : 'Aktifkan'}
        >
          {item.available ? <FiToggleRight size={24} /> : <FiToggleLeft size={24} />}
        </button>
      </div>

      <div className={styles.cardBody}>
        <h3 className={styles.itemName}>{item.name}</h3>
        <span className={styles.itemPrice}>
          Rp{item.price.toLocaleString('id-ID')}
        </span>
      </div>

      <div className={styles.cardFooter}>
        <span className={`${styles.statusDot} ${item.available ? styles.active : styles.inactive}`} />
        <span className={styles.statusText}>
          {item.available ? 'Tersedia' : 'Tidak Tersedia'}
        </span>
      </div>
    </div>
  );
}
