import { FiDollarSign, FiShoppingBag, FiTrendingUp, FiAward } from 'react-icons/fi';
import { getSalesStats, getSalesHistory, getSalesByCategory } from '@/actions/sales';
import { orderTypeLabels } from '@/types/order';
import styles from './penjualan.module.scss';

interface PenjualanPageProps {
  searchParams: Promise<{ period?: string }>;
}

export default async function PenjualanPage({ searchParams }: PenjualanPageProps) {
  const params = await searchParams;
  const period = (params.period || 'today') as 'today' | 'week' | 'month';

  const [stats, history, categories] = await Promise.all([
    getSalesStats(period),
    getSalesHistory(period),
    getSalesByCategory(period),
  ]);

  const maxCatRevenue = Math.max(...categories.map((c) => c.revenue), 1);

  const periodLabels: Record<string, string> = {
    today: 'Hari Ini',
    week: 'Minggu Ini',
    month: 'Bulan Ini',
  };

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Penjualan</h1>
          <p className={styles.pageSubtitle}>Laporan penjualan dan analitik</p>
        </div>
        <div className={styles.periodTabs}>
          {(['today', 'week', 'month'] as const).map((p) => (
            <a
              key={p}
              href={`/penjualan?period=${p}`}
              className={`${styles.periodTab} ${period === p ? styles.periodTabActive : ''}`}
            >
              {periodLabels[p]}
            </a>
          ))}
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
              Rp{stats.totalRevenue.toLocaleString('id-ID')}
            </span>
            <span className={styles.statLabel}>Total Revenue</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconOrders}`}>
            <FiShoppingBag size={22} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{stats.totalTransactions}</span>
            <span className={styles.statLabel}>Jumlah Transaksi</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconAvg}`}>
            <FiTrendingUp size={22} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>
              Rp{Math.round(stats.avgTransaction).toLocaleString('id-ID')}
            </span>
            <span className={styles.statLabel}>Rata-rata Transaksi</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.iconTop}`}>
            <FiAward size={22} />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{stats.topCategory}</span>
            <span className={styles.statLabel}>Kategori Terlaris</span>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className={styles.contentGrid}>
        {/* Sales History Table */}
        <div className={styles.tableCard}>
          <h2 className={styles.sectionTitle}>Riwayat Penjualan</h2>
          {history.length > 0 ? (
            <div className={styles.tableWrapper}>
              <table className={styles.salesTable}>
                <thead>
                  <tr>
                    <th>No. Pesanan</th>
                    <th>Tipe</th>
                    <th>Lokasi</th>
                    <th>Staff</th>
                    <th>Item</th>
                    <th className={styles.textRight}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((sale) => (
                    <tr key={sale.id}>
                      <td className={styles.orderNum}>
                        #{String(sale.orderNumber).padStart(3, '0')}
                      </td>
                      <td>
                        <span className={styles.typeBadge}>
                          {orderTypeLabels[sale.type as keyof typeof orderTypeLabels] || sale.type}
                        </span>
                      </td>
                      <td>{sale.tableOrRoom}</td>
                      <td>{sale.staffName}</td>
                      <td className={styles.itemsCell}>
                        {sale.items.map((item, idx) => (
                          <span key={idx} className={styles.itemTag}>
                            {item.name} x{item.qty}
                          </span>
                        ))}
                      </td>
                      <td className={`${styles.textRight} ${styles.totalCell}`}>
                        Rp{sale.totalAmount.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>💰</span>
              <p>Belum ada penjualan untuk periode ini</p>
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className={styles.categoryCard}>
          <h2 className={styles.sectionTitle}>Revenue per Kategori</h2>
          <div className={styles.categoryList}>
            {categories.map((cat) => (
              <div key={cat.category} className={styles.categoryItem}>
                <div className={styles.categoryInfo}>
                  <span className={styles.categoryName}>{cat.category}</span>
                  <span className={styles.categoryRevenue}>
                    Rp{cat.revenue.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className={styles.categoryBarWrapper}>
                  <div
                    className={styles.categoryBar}
                    style={{ width: `${(cat.revenue / maxCatRevenue) * 100}%` }}
                  />
                </div>
                <span className={styles.categoryCount}>{cat.count} item terjual</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
