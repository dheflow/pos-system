'use client';

import { useState } from 'react';
import { FiPlus, FiDownload } from 'react-icons/fi';
import AddOrderModal from './AddOrderModal';
import styles from './PesananActions.module.scss';

export default function PesananActions() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div className={styles.headerActions}>
        <button className={styles.downloadBtn} aria-label="Download">
          <FiDownload size={18} />
        </button>
        <button className={styles.addBtn} onClick={() => setShowModal(true)}>
          <FiPlus size={18} />
          <span>Tambah Pesanan Baru</span>
        </button>
      </div>
      <AddOrderModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </>
  );
}
