'use server';

import { prisma } from '@/lib/prisma';

export interface DashboardStats {
  todayRevenue: number;
  todayOrders: number;
  avgOrderValue: number;
  activeOrders: number;
  completedOrders: number;
  totalMenuItems: number;
}

export interface RecentOrder {
  id: string;
  orderNumber: number;
  status: string;
  type: string;
  tableOrRoom: string;
  staffName: string;
  totalAmount: number;
  createdAt: Date;
}

export interface HourlyRevenue {
  hour: number;
  revenue: number;
  orders: number;
}

// ==========================================
// GET: Dashboard Statistics
// ==========================================
export async function getDashboardStats(): Promise<DashboardStats> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [activeOrders, completedToday, todayOrders, totalMenuItems] = await Promise.all([
    prisma.order.count({
      where: { status: { in: ['PENDING', 'PREPARING', 'READY'] } },
    }),
    prisma.order.findMany({
      where: {
        status: 'COMPLETED',
        updatedAt: { gte: today },
      },
      include: { items: true },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: today } },
      include: { items: true },
    }),
    prisma.menuItem.count({ where: { available: true } }),
  ]);

  const todayRevenue = completedToday.reduce(
    (sum, order) => sum + order.items.reduce((s, item) => s + item.price * item.qty, 0),
    0
  );

  const totalOrders = todayOrders.length;
  const avgOrderValue = totalOrders > 0 ? todayRevenue / totalOrders : 0;

  return {
    todayRevenue,
    todayOrders: totalOrders,
    avgOrderValue,
    activeOrders,
    completedOrders: completedToday.length,
    totalMenuItems,
  };
}

// ==========================================
// GET: Recent Orders (last 8)
// ==========================================
export async function getRecentOrders(): Promise<RecentOrder[]> {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: 'desc' },
    take: 8,
  });

  return orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    type: order.type,
    tableOrRoom: order.tableOrRoom,
    staffName: order.staffName,
    totalAmount: order.items.reduce((sum, item) => sum + item.price * item.qty, 0),
    createdAt: order.createdAt,
  }));
}

// ==========================================
// GET: Revenue by hour (for chart)
// ==========================================
export async function getRevenueByHour(): Promise<HourlyRevenue[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const completedOrders = await prisma.order.findMany({
    where: {
      status: 'COMPLETED',
      updatedAt: { gte: today },
    },
    include: { items: true },
  });

  const hourlyMap = new Map<number, { revenue: number; orders: number }>();

  // Initialize hours 8-22
  for (let h = 8; h <= 22; h++) {
    hourlyMap.set(h, { revenue: 0, orders: 0 });
  }

  for (const order of completedOrders) {
    const hour = order.updatedAt.getHours();
    const existing = hourlyMap.get(hour) || { revenue: 0, orders: 0 };
    const orderTotal = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    hourlyMap.set(hour, {
      revenue: existing.revenue + orderTotal,
      orders: existing.orders + 1,
    });
  }

  return Array.from(hourlyMap.entries())
    .map(([hour, data]) => ({ hour, ...data }))
    .sort((a, b) => a.hour - b.hour);
}
