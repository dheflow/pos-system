'use client';

import { useState, useEffect, useRef } from 'react';
import { FiUser, FiChevronDown, FiSettings, FiLogOut, FiShield } from 'react-icons/fi';
import styles from './ProfileDropdown.module.scss';

export default function ProfileDropdown() {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [open]);

  return (
    <div className={styles.wrapper} ref={dropdownRef}>
      <button
        className={styles.profileBtn}
        onClick={() => setOpen(!open)}
        aria-label="Profile menu"
      >
        <div className={styles.avatar}>
          <FiUser size={16} />
        </div>
        <span className={styles.profileName}>Admin</span>
        <FiChevronDown
          size={14}
          className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
        />
      </button>

      {open && (
        <div className={styles.dropdown}>
          {/* User info */}
          <div className={styles.userInfo}>
            <div className={styles.userAvatar}>
              <FiUser size={20} />
            </div>
            <div className={styles.userMeta}>
              <span className={styles.userName}>Admin</span>
              <span className={styles.userRole}>Administrator</span>
            </div>
          </div>

          <div className={styles.divider} />

          {/* Menu items */}
          <div className={styles.menuList}>
            <button className={styles.menuItem} onClick={() => setOpen(false)}>
              <FiUser size={16} />
              <span>Profil Saya</span>
            </button>
            <button className={styles.menuItem} onClick={() => setOpen(false)}>
              <FiSettings size={16} />
              <span>Pengaturan</span>
            </button>
            <button className={styles.menuItem} onClick={() => setOpen(false)}>
              <FiShield size={16} />
              <span>Keamanan</span>
            </button>
          </div>

          <div className={styles.divider} />

          <div className={styles.menuList}>
            <button className={`${styles.menuItem} ${styles.logoutBtn}`} onClick={() => setOpen(false)}>
              <FiLogOut size={16} />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
