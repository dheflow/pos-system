'use client';

import { useState, useTransition, useEffect } from 'react';
import { FiX, FiPlus, FiMinus, FiTrash2 } from 'react-icons/fi';
import { createOrder } from '@/actions/orders';
import { getMenuItems } from '@/actions/menu';
import styles from './AddOrderModal.module.scss';

interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  available: boolean;
}

interface SelectedItem {
  menuItemId: string;
  name: string;
  price: number;
  qty: number;
}

interface AddOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const orderTypes = [
  { value: 'TABLE', label: 'Meja', icon: '🪑' },
  { value: 'VIP_ROOM', label: 'VIP Room', icon: '👑' },
  { value: 'TAKE_AWAY', label: 'Take Away', icon: '📦' },
  { value: 'ONLINE', label: 'Online', icon: '🌐' },
] as const;

export default function AddOrderModal({ isOpen, onClose }: AddOrderModalProps) {
  const [isPending, startTransition] = useTransition();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [orderType, setOrderType] = useState<string>('TABLE');
  const [tableOrRoom, setTableOrRoom] = useState('');
  const [guests, setGuests] = useState('');
  const [staffName, setStaffName] = useState('');
  const [notes, setNotes] = useState('');
  const [searchMenu, setSearchMenu] = useState('');
  const [showMenuPicker, setShowMenuPicker] = useState(false);

  useEffect(() => {
    if (isOpen) {
      getMenuItems().then(setMenuItems);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredMenu = menuItems.filter(
    (item) =>
      item.available &&
      item.name.toLowerCase().includes(searchMenu.toLowerCase())
  );

  const addItem = (item: MenuItem) => {
    const existing = selectedItems.find((s) => s.menuItemId === item.id);
    if (existing) {
      setSelectedItems(
        selectedItems.map((s) =>
          s.menuItemId === item.id ? { ...s, qty: s.qty + 1 } : s
        )
      );
    } else {
      setSelectedItems([
        ...selectedItems,
        { menuItemId: item.id, name: item.name, price: item.price, qty: 1 },
      ]);
    }
    setSearchMenu('');
    setShowMenuPicker(false);
  };

  const updateQty = (menuItemId: string, delta: number) => {
    setSelectedItems(
      selectedItems
        .map((s) =>
          s.menuItemId === menuItemId ? { ...s, qty: Math.max(0, s.qty + delta) } : s
        )
        .filter((s) => s.qty > 0)
    );
  };

  const removeItem = (menuItemId: string) => {
    setSelectedItems(selectedItems.filter((s) => s.menuItemId !== menuItemId));
  };

  const totalAmount = selectedItems.reduce((sum, s) => sum + s.price * s.qty, 0);

  const handleSubmit = () => {
    if (!orderType || !tableOrRoom || !staffName || selectedItems.length === 0) return;

    startTransition(async () => {
      await createOrder({
        type: orderType as 'TABLE' | 'VIP_ROOM' | 'TAKE_AWAY' | 'ONLINE',
        tableOrRoom,
        guests: guests ? parseInt(guests) : undefined,
        staffName,
        notes: notes || undefined,
        items: selectedItems.map((s) => ({
          menuItemId: s.menuItemId,
          name: s.name,
          qty: s.qty,
          price: s.price,
        })),
      });
      // Reset & close
      resetForm();
      onClose();
    });
  };

  const resetForm = () => {
    setSelectedItems([]);
    setOrderType('TABLE');
    setTableOrRoom('');
    setGuests('');
    setStaffName('');
    setNotes('');
    setSearchMenu('');
  };

  const canSubmit = orderType && tableOrRoom && staffName && selectedItems.length > 0;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Tambah Pesanan Baru</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <FiX size={20} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.modalBody}>
          {/* Order Type */}
          <div className={styles.field}>
            <label className={styles.label}>Tipe Pesanan</label>
            <div className={styles.typeGrid}>
              {orderTypes.map((t) => (
                <button
                  key={t.value}
                  className={`${styles.typeBtn} ${orderType === t.value ? styles.typeBtnActive : ''}`}
                  onClick={() => {
                    setOrderType(t.value);
                    if (t.value === 'TAKE_AWAY') setTableOrRoom('Take Away');
                    else if (t.value === 'ONLINE') setTableOrRoom('Online');
                    else setTableOrRoom('');
                  }}
                  type="button"
                >
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Table/Room & Guests */}
          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>
                {orderType === 'VIP_ROOM' ? 'Nama Ruangan' : orderType === 'TABLE' ? 'Nomor Meja' : 'Lokasi'}
              </label>
              <input
                type="text"
                className={styles.input}
                placeholder={orderType === 'TABLE' ? 'Meja 08' : orderType === 'VIP_ROOM' ? 'VIP Room 01' : 'Lokasi'}
                value={tableOrRoom}
                onChange={(e) => setTableOrRoom(e.target.value)}
                disabled={orderType === 'TAKE_AWAY' || orderType === 'ONLINE'}
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Jumlah Tamu</label>
              <input
                type="number"
                className={styles.input}
                placeholder="0"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                min="0"
              />
            </div>
          </div>

          {/* Staff */}
          <div className={styles.field}>
            <label className={styles.label}>Nama Staff</label>
            <input
              type="text"
              className={styles.input}
              placeholder="Nama petugas..."
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
            />
          </div>

          {/* Menu Items Selection */}
          <div className={styles.field}>
            <label className={styles.label}>Item Pesanan</label>
            <div className={styles.menuPickerWrapper}>
              <input
                type="text"
                className={styles.input}
                placeholder="Cari menu untuk ditambahkan..."
                value={searchMenu}
                onChange={(e) => {
                  setSearchMenu(e.target.value);
                  setShowMenuPicker(true);
                }}
                onFocus={() => setShowMenuPicker(true)}
              />
              {showMenuPicker && searchMenu && (
                <div className={styles.menuDropdown}>
                  {filteredMenu.length > 0 ? (
                    filteredMenu.slice(0, 8).map((item) => (
                      <button
                        key={item.id}
                        className={styles.menuOption}
                        onClick={() => addItem(item)}
                        type="button"
                      >
                        <span className={styles.menuOptionName}>{item.name}</span>
                        <span className={styles.menuOptionPrice}>
                          Rp{item.price.toLocaleString('id-ID')}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className={styles.menuNoResult}>Menu tidak ditemukan</div>
                  )}
                </div>
              )}
            </div>

            {/* Selected Items */}
            {selectedItems.length > 0 && (
              <div className={styles.selectedItems}>
                {selectedItems.map((item) => (
                  <div key={item.menuItemId} className={styles.selectedItem}>
                    <div className={styles.selectedItemInfo}>
                      <span className={styles.selectedItemName}>{item.name}</span>
                      <span className={styles.selectedItemPrice}>
                        Rp{(item.price * item.qty).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className={styles.qtyControls}>
                      <button
                        className={styles.qtyBtn}
                        onClick={() => updateQty(item.menuItemId, -1)}
                        type="button"
                      >
                        <FiMinus size={14} />
                      </button>
                      <span className={styles.qtyValue}>{item.qty}</span>
                      <button
                        className={styles.qtyBtn}
                        onClick={() => updateQty(item.menuItemId, 1)}
                        type="button"
                      >
                        <FiPlus size={14} />
                      </button>
                      <button
                        className={styles.removeBtn}
                        onClick={() => removeItem(item.menuItemId)}
                        type="button"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className={styles.field}>
            <label className={styles.label}>Catatan (opsional)</label>
            <textarea
              className={styles.textarea}
              placeholder="Catatan tambahan..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <div className={styles.totalSection}>
            <span className={styles.totalLabel}>Total</span>
            <span className={styles.totalAmount}>Rp{totalAmount.toLocaleString('id-ID')}</span>
          </div>
          <div className={styles.footerActions}>
            <button className={styles.cancelBtn} onClick={onClose} type="button">
              Batal
            </button>
            <button
              className={styles.submitBtn}
              onClick={handleSubmit}
              disabled={!canSubmit || isPending}
              type="button"
            >
              {isPending ? 'Menyimpan...' : 'Buat Pesanan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
