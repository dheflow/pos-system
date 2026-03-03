import {
  FiDollarSign,
  FiShoppingBag,
  FiTrendingUp,
  FiActivity,
  FiClock,
} from 'react-icons/fi';
import StatCard from '@/components/orders/StatCard';
import { getDashboardStats, getRecentOrders, getRevenueByHour } from '@/actions/dashboard';
import { orderTypeLabels, orderStatusLabels } from '@/types/order';
import styles from './dashboard.module.scss';

export default async function DashboardPage() {
  const [stats, recentOrders, hourlyRevenue] = await Promise.all([
    getDashboardStats(),
    getRecentOrders(),
    getRevenueByHour(),
  ]);

  const maxRevenue = Math.max(...hourlyRevenue.map((h) => h.revenue), 1);

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <p className={styles.pageSubtitle}>
            Ringkasan aktivitas restoran hari ini
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconRevenue}`}>
            <FiDollarSign size={22} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>
              Rp{stats.todayRevenue.toLocaleString('id-ID')}
            </span>
            <span className={styles.statLabel}>Revenue Hari Ini</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconOrders}`}>
            <FiShoppingBag size={22} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{stats.todayOrders}</span>
            <span className={styles.statLabel}>Total Pesanan</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconAvg}`}>
            <FiTrendingUp size={22} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>
              Rp{Math.round(stats.avgOrderValue).toLocaleString('id-ID')}
            </span>
            <span className={styles.statLabel}>Rata-rata Pesanan</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconActive}`}>
            <FiActivity size={22} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{stats.activeOrders}</span>
            <span className={styles.statLabel}>Pesanan Aktif</span>
          </div>
        </div>
      </div>

      {/* Content Grid: Chart + Recent Orders */}
      <div className={styles.contentGrid}>
        {/* Revenue Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h2 className={styles.sectionTitle}>Revenue Per Jam</h2>
            <span className={styles.chartSubtitle}>Hari ini</span>
          </div>
          <div className={styles.chart}>
            {hourlyRevenue.map((item) => (
              <div key={item.hour} className={styles.chartBar}>
                <div className={styles.barWrapper}>
                  <div
                    className={styles.bar}
                    style={{
                      height: `${Math.max((item.revenue / maxRevenue) * 100, 4)}%`,
                    }}
                  />
                </div>
                <span className={styles.barLabel}>{`${item.hour}:00`}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className={styles.recentCard}>
          <div className={styles.recentHeader}>
            <h2 className={styles.sectionTitle}>Pesanan Terbaru</h2>
            <a href="/pesanan" className={styles.viewAllLink}>
              Lihat Semua →
            </a>
          </div>
          <div className={styles.recentList}>
            {recentOrders.map((order) => (
              <div key={order.id} className={styles.recentItem}>
                <div className={styles.recentLeft}>
                  <span className={styles.recentOrderNum}>
                    #{String(order.orderNumber).padStart(3, '0')}
                  </span>
                  <div className={styles.recentMeta}>
                    <span>{order.tableOrRoom}</span>
                    <span className={styles.dot}>•</span>
                    <span>{order.staffName}</span>
                  </div>
                </div>
                <div className={styles.recentRight}>
                  <span className={styles.recentAmount}>
                    Rp{order.totalAmount.toLocaleString('id-ID')}
                  </span>
                  <span
                    className={`${styles.recentStatus} ${
                      styles[`status${order.status.charAt(0) + order.status.slice(1).toLowerCase()}`]
                    }`}
                  >
                    {orderStatusLabels[order.status as keyof typeof orderStatusLabels]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Stats */}
      <div className={styles.bottomStats}>
        <div className={styles.bottomStatCard}>
          <span className={styles.bottomStatValue}>{stats.completedOrders}</span>
          <span className={styles.bottomStatLabel}>Pesanan Selesai</span>
        </div>
        <div className={styles.bottomStatCard}>
          <span className={styles.bottomStatValue}>{stats.totalMenuItems}</span>
          <span className={styles.bottomStatLabel}>Item Menu Aktif</span>
        </div>
      </div>
    </div>
  );
}
