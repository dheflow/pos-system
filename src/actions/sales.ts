'use server';

import { prisma } from '@/lib/prisma';

export interface SalesStats {
  totalRevenue: number;
  totalTransactions: number;
  avgTransaction: number;
  topCategory: string;
}

export interface SaleRecord {
  id: string;
  orderNumber: number;
  type: string;
  tableOrRoom: string;
  staffName: string;
  items: { name: string; qty: number; price: number }[];
  totalAmount: number;
  completedAt: Date;
}

export interface CategorySales {
  category: string;
  revenue: number;
  count: number;
}

// ==========================================
// GET: Sales statistics for a period
// ==========================================
export async function getSalesStats(period: 'today' | 'week' | 'month' = 'today'): Promise<SalesStats> {
  const startDate = new Date();
  if (period === 'today') {
    startDate.setHours(0, 0, 0, 0);
  } else if (period === 'week') {
    startDate.setDate(startDate.getDate() - 7);
    startDate.setHours(0, 0, 0, 0);
  } else {
    startDate.setDate(startDate.getDate() - 30);
    startDate.setHours(0, 0, 0, 0);
  }

  const completedOrders = await prisma.order.findMany({
    where: {
      status: 'COMPLETED',
      updatedAt: { gte: startDate },
    },
    include: {
      items: {
        include: {
          menuItem: { select: { category: true } },
        },
      },
    },
  });

  const totalRevenue = completedOrders.reduce(
    (sum, order) => sum + order.items.reduce((s, item) => s + item.price * item.qty, 0),
    0
  );

  const totalTransactions = completedOrders.length;
  const avgTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

  // Find top category
  const categoryMap = new Map<string, number>();
  for (const order of completedOrders) {
    for (const item of order.items) {
      const cat = item.menuItem?.category || 'Lainnya';
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + item.price * item.qty);
    }
  }

  let topCategory = '-';
  let maxRevenue = 0;
  for (const [cat, rev] of categoryMap) {
    if (rev > maxRevenue) {
      topCategory = cat;
      maxRevenue = rev;
    }
  }

  return { totalRevenue, totalTransactions, avgTransaction, topCategory };
}

// ==========================================
// GET: Sales history (completed orders)
// ==========================================
export async function getSalesHistory(period: 'today' | 'week' | 'month' = 'today'): Promise<SaleRecord[]> {
  const startDate = new Date();
  if (period === 'today') {
    startDate.setHours(0, 0, 0, 0);
  } else if (period === 'week') {
    startDate.setDate(startDate.getDate() - 7);
    startDate.setHours(0, 0, 0, 0);
  } else {
    startDate.setDate(startDate.getDate() - 30);
    startDate.setHours(0, 0, 0, 0);
  }

  const orders = await prisma.order.findMany({
    where: {
      status: 'COMPLETED',
      updatedAt: { gte: startDate },
    },
    include: {
      items: {
        select: { name: true, qty: true, price: true },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  return orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    type: order.type,
    tableOrRoom: order.tableOrRoom,
    staffName: order.staffName,
    items: order.items,
    totalAmount: order.items.reduce((sum, item) => sum + item.price * item.qty, 0),
    completedAt: order.updatedAt,
  }));
}

// ==========================================
// GET: Revenue by category
// ==========================================
export async function getSalesByCategory(period: 'today' | 'week' | 'month' = 'today'): Promise<CategorySales[]> {
  const startDate = new Date();
  if (period === 'today') {
    startDate.setHours(0, 0, 0, 0);
  } else if (period === 'week') {
    startDate.setDate(startDate.getDate() - 7);
    startDate.setHours(0, 0, 0, 0);
  } else {
    startDate.setDate(startDate.getDate() - 30);
    startDate.setHours(0, 0, 0, 0);
  }

  const orders = await prisma.order.findMany({
    where: {
      status: 'COMPLETED',
      updatedAt: { gte: startDate },
    },
    include: {
      items: {
        include: {
          menuItem: { select: { category: true } },
        },
      },
    },
  });

  const categoryMap = new Map<string, { revenue: number; count: number }>();

  for (const order of orders) {
    for (const item of order.items) {
      const cat = item.menuItem?.category || 'Lainnya';
      const existing = categoryMap.get(cat) || { revenue: 0, count: 0 };
      categoryMap.set(cat, {
        revenue: existing.revenue + item.price * item.qty,
        count: existing.count + item.qty,
      });
    }
  }

  return Array.from(categoryMap.entries())
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.revenue - a.revenue);
}
