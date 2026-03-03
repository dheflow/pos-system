import StatCard from '@/components/orders/StatCard';
import TableCard from '@/components/tables/TableCard';
import { getTables, getTableStats } from '@/actions/tables';
import styles from './meja.module.scss';

export default async function MejaPage() {
  const [tables, stats] = await Promise.all([getTables(), getTableStats()]);

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Manajemen Meja</h1>
          <p className={styles.pageSubtitle}>
            Kelola status dan kapasitas meja restoran
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        <StatCard icon={<span>✅</span>} value={stats.available} label="Tersedia" />
        <StatCard icon={<span>🔴</span>} value={stats.occupied} label="Terisi" />
        <StatCard icon={<span>📋</span>} value={stats.reserved} label="Dipesan" />
        <StatCard icon={<span>🔧</span>} value={stats.maintenance} label="Maintenance" />
      </div>

      {/* Legend */}
      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <span className={`${styles.legendDot} ${styles.dotAvailable}`} />
          <span>Tersedia</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendDot} ${styles.dotOccupied}`} />
          <span>Terisi</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendDot} ${styles.dotReserved}`} />
          <span>Dipesan</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendDot} ${styles.dotMaintenance}`} />
          <span>Maintenance</span>
        </div>
        <span className={styles.legendHint}>Klik meja untuk mengubah status</span>
      </div>

      {/* Table Grid */}
      <div className={styles.tableGrid}>
        {tables.map((table) => (
          <TableCard key={table.id} table={table} />
        ))}
      </div>
    </div>
  );
}
