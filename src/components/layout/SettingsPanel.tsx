'use client';

import { useState, useEffect, useRef } from 'react';
import { FiSettings, FiInfo, FiDatabase, FiClock } from 'react-icons/fi';
import styles from './SettingsPanel.module.scss';

export default function SettingsPanel() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [open]);

  return (
    <div className={styles.wrapper} ref={panelRef}>
      <button
        className={styles.iconBtn}
        onClick={() => setOpen(!open)}
        aria-label="Pengaturan"
      >
        <FiSettings size={18} />
      </button>

      {open && (
        <div className={styles.dropdown}>
          <div className={styles.dropdownHeader}>
            <h3 className={styles.dropdownTitle}>Pengaturan Cepat</h3>
          </div>

          <div className={styles.settingsList}>
            <div className={styles.settingItem}>
              <div className={styles.settingIcon}>
                <FiDatabase size={16} />
              </div>
              <div className={styles.settingContent}>
                <span className={styles.settingLabel}>Nama Restoran</span>
                <span className={styles.settingValue}>POS Restaurant</span>
              </div>
            </div>

            <div className={styles.settingItem}>
              <div className={styles.settingIcon}>
                <FiClock size={16} />
              </div>
              <div className={styles.settingContent}>
                <span className={styles.settingLabel}>Jam Operasional</span>
                <span className={styles.settingValue}>08:00 - 22:00</span>
              </div>
            </div>

            <div className={styles.settingItem}>
              <div className={styles.settingIcon}>
                <FiInfo size={16} />
              </div>
              <div className={styles.settingContent}>
                <span className={styles.settingLabel}>Versi Aplikasi</span>
                <span className={styles.settingValue}>v1.0.0</span>
              </div>
            </div>
          </div>

          <div className={styles.dropdownFooter}>
            <span className={styles.footerText}>
              © 2026 POS System
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
