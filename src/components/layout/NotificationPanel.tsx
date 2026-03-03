'use client';

import { useState, useEffect, useRef, useTransition } from 'react';
import { FiBell, FiCheck, FiCheckCircle, FiShoppingBag, FiGrid, FiStar, FiInfo } from 'react-icons/fi';
import { getNotifications, getUnreadCount, markAsRead, markAllAsRead } from '@/actions/notifications';
import type { NotificationData } from '@/actions/notifications';
import styles from './NotificationPanel.module.scss';

const typeIcons: Record<string, React.ReactNode> = {
  ORDER: <FiShoppingBag size={16} />,
  TABLE: <FiGrid size={16} />,
  VIP_ROOM: <FiStar size={16} />,
  SYSTEM: <FiInfo size={16} />,
};

const typeColors: Record<string, string> = {
  ORDER: 'order',
  TABLE: 'table',
  VIP_ROOM: 'vip',
  SYSTEM: 'system',
};

function timeAgo(date: Date): string {
  const now = new Date();
  const diff = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);
  if (diff < 60) return 'Baru saja';
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  return `${Math.floor(diff / 86400)} hari lalu`;
}

export default function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isPending, startTransition] = useTransition();
  const panelRef = useRef<HTMLDivElement>(null);

  // Fetch data on mount and when panel opens
  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (open) loadData();
  }, [open]);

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

  async function loadData() {
    const [notifs, count] = await Promise.all([
      getNotifications(),
      getUnreadCount(),
    ]);
    setNotifications(notifs);
    setUnreadCount(count);
  }

  function handleMarkAsRead(id: string) {
    startTransition(async () => {
      await markAsRead(id);
      await loadData();
    });
  }

  function handleMarkAllAsRead() {
    startTransition(async () => {
      await markAllAsRead();
      await loadData();
    });
  }

  return (
    <div className={styles.wrapper} ref={panelRef}>
      <button
        className={styles.iconBtn}
        onClick={() => setOpen(!open)}
        aria-label="Notifikasi"
      >
        <FiBell size={18} />
        {unreadCount > 0 && (
          <span className={styles.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {open && (
        <div className={styles.dropdown}>
          <div className={styles.dropdownHeader}>
            <h3 className={styles.dropdownTitle}>Notifikasi</h3>
            {unreadCount > 0 && (
              <button
                className={styles.markAllBtn}
                onClick={handleMarkAllAsRead}
                disabled={isPending}
              >
                <FiCheckCircle size={14} />
                Tandai semua dibaca
              </button>
            )}
          </div>

          <div className={styles.notifList}>
            {notifications.length === 0 ? (
              <div className={styles.empty}>
                <FiBell size={32} />
                <p>Tidak ada notifikasi</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`${styles.notifItem} ${!notif.isRead ? styles.unread : ''}`}
                >
                  <div className={`${styles.notifIcon} ${styles[typeColors[notif.type] || 'system']}`}>
                    {typeIcons[notif.type] || <FiInfo size={16} />}
                  </div>
                  <div className={styles.notifContent}>
                    <span className={styles.notifTitle}>{notif.title}</span>
                    <span className={styles.notifMessage}>{notif.message}</span>
                    <span className={styles.notifTime}>{timeAgo(notif.createdAt)}</span>
                  </div>
                  {!notif.isRead && (
                    <button
                      className={styles.readBtn}
                      onClick={() => handleMarkAsRead(notif.id)}
                      title="Tandai dibaca"
                      disabled={isPending}
                    >
                      <FiCheck size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
