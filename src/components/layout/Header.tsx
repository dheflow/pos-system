'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  FiMenu,
  FiX,
} from 'react-icons/fi';
import NotificationPanel from './NotificationPanel';
import SettingsPanel from './SettingsPanel';
import ProfileDropdown from './ProfileDropdown';
import styles from './Header.module.scss';

const navItems = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Menu', href: '/menu' },
  { label: 'Pesanan', href: '/pesanan' },
  { label: 'Meja', href: '/meja' },
  { label: 'Ruang VIP', href: '/ruang-vip' },
  { label: 'Penjualan', href: '/penjualan' },
];

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        {/* Brand */}
        <Link href="/" className={styles.brand}>
          <span className={styles.brandIcon}>🔥</span>
          <span className={styles.brandText}>POS System</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navLink} ${
                pathname === item.href ? styles.navLinkActive : ''
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Section */}
        <div className={styles.rightSection}>
          <NotificationPanel />
          <SettingsPanel />
          <ProfileDropdown />
        </div>

        {/* Mobile Hamburger */}
        <button
          className={styles.hamburger}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Menu"
        >
          {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <nav className={styles.mobileNav}>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.mobileNavLink} ${
                pathname === item.href ? styles.mobileNavLinkActive : ''
              }`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
