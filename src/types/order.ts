import { OrderStatus, OrderType } from '@/generated/prisma/client';

export type { OrderStatus, OrderType };

export interface OrderItemData {
  id: string;
  name: string;
  qty: number;
  price: number;
}

export interface OrderData {
  id: string;
  orderNumber: number;
  status: OrderStatus;
  type: OrderType;
  tableOrRoom: string;
  guests: number | null;
  staffName: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  items: OrderItemData[];
}

export interface OrderStats {
  totalPending: number;
  preparing: number;
  readyToServe: number;
  todayComplete: number;
  todayTotal: number;
}

export interface CreateOrderInput {
  type: OrderType;
  tableOrRoom: string;
  guests?: number;
  staffName: string;
  notes?: string;
  items: {
    menuItemId?: string;
    name: string;
    qty: number;
    price: number;
  }[];
}

// Helper: map OrderType enum to display label
export const orderTypeLabels: Record<OrderType, string> = {
  TABLE: 'Meja',
  VIP_ROOM: 'VIP Room',
  TAKE_AWAY: 'Take Away',
  ONLINE: 'Online',
};

// Helper: map OrderStatus enum to display label
export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: 'Menunggu',
  PREPARING: 'Diproses',
  READY: 'Siap',
  COMPLETED: 'Selesai',
  CANCELLED: 'Dibatalkan',
};

// Helper: map to UI status for components
export function toUiStatus(status: OrderStatus): 'pending' | 'preparing' | 'ready' {
  switch (status) {
    case 'PREPARING': return 'preparing';
    case 'READY': return 'ready';
    default: return 'pending';
  }
}

// Helper: calculate elapsed time from order creation
export function getElapsedTime(createdAt: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - createdAt.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

// Helper: calculate work time progress (max 60 mins = 100%)
export function getWorkTimeProgress(createdAt: Date): number {
  const now = new Date();
  const diffMs = now.getTime() - createdAt.getTime();
  const diffMins = diffMs / 60000;
  return Math.min(Math.round((diffMins / 60) * 100), 100);
}
