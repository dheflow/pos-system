import { FiSearch, FiSliders } from 'react-icons/fi';
import StatCard from '@/components/orders/StatCard';
import OrderCard from '@/components/orders/OrderCard';
import ProgressBar from '@/components/orders/ProgressBar';
import PesananActions from '@/components/orders/PesananActions';
import { getOrders, getOrderStats } from '@/actions/orders';
import { toUiStatus, getElapsedTime, getWorkTimeProgress, orderTypeLabels } from '@/types/order';
import styles from './pesanan.module.scss';

export default async function PesananPage() {
  const [orders, stats] = await Promise.all([
    getOrders(),
    getOrderStats(),
  ]);

  // Transform DB orders to UI format
  const uiOrders = orders.map((order) => ({
    id: `Pesanan ${String(order.orderNumber).padStart(3, '0')}`,
    dbId: order.id,
    status: toUiStatus(order.status),
    dbStatus: order.status,
    type: orderTypeLabels[order.type],
    tableOrRoom: order.tableOrRoom,
    guests: order.guests,
    time: getElapsedTime(order.createdAt),
    staff: order.staffName,
    workTime: getElapsedTime(order.createdAt),
    workTimeProgress: getWorkTimeProgress(order.createdAt),
    items: order.items.map((item) => ({
      name: item.name,
      qty: item.qty,
      price: item.price,
    })),
    totalAmount: order.items.reduce((sum, item) => sum + item.price * item.qty, 0),
  }));

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Manajemen Pesanan</h1>
        <PesananActions />
      </div>

      {/* Summary Stats */}
      <div className={styles.statsGrid}>
        <StatCard
          icon={<span>🔥</span>}
          value={stats.totalPending}
          label="Total Pesanan Tertunda"
        />
        <StatCard
          icon={<span>👨‍🍳</span>}
          value={stats.preparing}
          label="Sedang Diproses"
        />
        <StatCard
          icon={<span>🍽️</span>}
          value={stats.readyToServe}
          label="Siap Disajikan"
        />
        <StatCard
          icon={<span>✅</span>}
          value={`${stats.todayComplete}/${stats.todayTotal}`}
          label="Pesanan Selesai Hari Ini"
          variant="highlight"
        >
          <ProgressBar
            current={stats.todayComplete}
            total={stats.todayTotal || 1}
          />
        </StatCard>
      </div>

      {/* Active Orders Section */}
      <div className={styles.ordersSection}>
        <div className={styles.ordersSectionHeader}>
          <h2 className={styles.sectionTitle}>Pesanan Aktif</h2>
          <div className={styles.sectionActions}>
            <div className={styles.searchBox}>
              <FiSearch size={16} />
              <input type="text" placeholder="Cari pesanan..." className={styles.searchInput} />
            </div>
            <button className={styles.filterBtn} aria-label="Filter">
              <FiSliders size={16} />
            </button>
          </div>
        </div>

        <div className={styles.ordersGrid}>
          {uiOrders.map((order) => (
            <OrderCard key={order.dbId} order={order} />
          ))}
        </div>
      </div>
    </div>
  );
}
