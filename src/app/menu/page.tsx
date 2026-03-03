import { FiPlus, FiGrid, FiList } from 'react-icons/fi';
import MenuCard from '@/components/menu/MenuCard';
import { getMenuItems, getMenuCategories, getMenuStats } from '@/actions/menu';
import styles from './menu.module.scss';

interface MenuPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function MenuPage({ searchParams }: MenuPageProps) {
  const params = await searchParams;
  const activeCategory = params.category || 'Semua';

  const [items, categories, stats] = await Promise.all([
    getMenuItems(activeCategory),
    getMenuCategories(),
    getMenuStats(),
  ]);

  const allCategories = ['Semua', ...categories];

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Menu</h1>
          <p className={styles.pageSubtitle}>Kelola menu restoran Anda</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.addBtn}>
            <FiPlus size={18} />
            <span>Tambah Menu</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className={styles.statsRow}>
        <div className={styles.miniStat}>
          <span className={styles.miniStatValue}>{stats.total}</span>
          <span className={styles.miniStatLabel}>Total Item</span>
        </div>
        <div className={styles.miniStat}>
          <span className={`${styles.miniStatValue} ${styles.textGreen}`}>{stats.available}</span>
          <span className={styles.miniStatLabel}>Tersedia</span>
        </div>
        <div className={styles.miniStat}>
          <span className={`${styles.miniStatValue} ${styles.textRed}`}>{stats.unavailable}</span>
          <span className={styles.miniStatLabel}>Tidak Tersedia</span>
        </div>
        <div className={styles.miniStat}>
          <span className={`${styles.miniStatValue} ${styles.textPurple}`}>{stats.categories}</span>
          <span className={styles.miniStatLabel}>Kategori</span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className={styles.categoryTabs}>
        {allCategories.map((cat) => (
          <a
            key={cat}
            href={cat === 'Semua' ? '/menu' : `/menu?category=${encodeURIComponent(cat)}`}
            className={`${styles.categoryTab} ${activeCategory === cat ? styles.categoryTabActive : ''}`}
          >
            {cat}
          </a>
        ))}
      </div>

      {/* Menu Grid */}
      <div className={styles.menuGrid}>
        {items.length > 0 ? (
          items.map((item) => <MenuCard key={item.id} item={item} />)
        ) : (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>🍽️</span>
            <p className={styles.emptyText}>Belum ada menu di kategori ini</p>
          </div>
        )}
      </div>
    </div>
  );
}
