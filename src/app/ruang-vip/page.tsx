import StatCard from '@/components/orders/StatCard';
import VIPRoomCard from '@/components/viproom/VIPRoomCard';
import { getVIPRooms, getVIPRoomStats } from '@/actions/viprooms';
import styles from './vip.module.scss';

export default async function RuangVipPage() {
  const [rooms, stats] = await Promise.all([getVIPRooms(), getVIPRoomStats()]);

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Ruang VIP</h1>
          <p className={styles.pageSubtitle}>
            Kelola ruangan VIP dan status penggunaan
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        <StatCard icon={<span>👑</span>} value={stats.total} label="Total Ruangan" />
        <StatCard icon={<span>✅</span>} value={stats.available} label="Tersedia" />
        <StatCard icon={<span>🔴</span>} value={stats.occupied} label="Terisi" />
        <StatCard icon={<span>📋</span>} value={stats.reserved} label="Dipesan" />
      </div>

      {/* Room Grid */}
      <div className={styles.roomGrid}>
        {rooms.map((room) => (
          <VIPRoomCard key={room.id} room={room} />
        ))}
      </div>
    </div>
  );
}
