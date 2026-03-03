'use server';

import { prisma } from '@/lib/prisma';
import { OrderStatus } from '@/generated/prisma/client';
import { revalidatePath } from 'next/cache';
import { OrderData, OrderStats, CreateOrderInput } from '@/types/order';

// ==========================================
// GET: Fetch orders with optional status filter
// ==========================================
export async function getOrders(status?: OrderStatus): Promise<OrderData[]> {
  const orders = await prisma.order.findMany({
    where: status ? { status } : {
      status: { in: ['PENDING', 'PREPARING', 'READY'] }
    },
    include: {
      items: {
        select: {
          id: true,
          name: true,
          qty: true,
          price: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return orders;
}

// ==========================================
// GET: Fetch order statistics
// ==========================================
export async function getOrderStats(): Promise<OrderStats> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalPending, preparing, readyToServe, todayComplete, todayTotal] = await Promise.all([
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.count({ where: { status: 'PREPARING' } }),
    prisma.order.count({ where: { status: 'READY' } }),
    prisma.order.count({
      where: {
        status: 'COMPLETED',
        updatedAt: { gte: today },
      },
    }),
    prisma.order.count({
      where: {
        createdAt: { gte: today },
      },
    }),
  ]);

  return {
    totalPending,
    preparing,
    readyToServe,
    todayComplete,
    todayTotal,
  };
}

// ==========================================
// CREATE: Create a new order
// ==========================================
export async function createOrder(input: CreateOrderInput) {
  const order = await prisma.order.create({
    data: {
      type: input.type,
      tableOrRoom: input.tableOrRoom,
      guests: input.guests,
      staffName: input.staffName,
      notes: input.notes,
      items: {
        create: input.items.map((item) => ({
          menuItemId: item.menuItemId,
          name: item.name,
          qty: item.qty,
          price: item.price,
        })),
      },
    },
    include: {
      items: true,
    },
  });

  revalidatePath('/pesanan');
  return order;
}

// ==========================================
// UPDATE: Update order status
// ==========================================
export async function updateOrderStatus(orderId: string, newStatus: OrderStatus) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status: newStatus },
  });

  revalidatePath('/pesanan');
  return order;
}

// ==========================================
// DELETE: Delete/cancel an order
// ==========================================
export async function deleteOrder(orderId: string) {
  await prisma.order.delete({
    where: { id: orderId },
  });

  revalidatePath('/pesanan');
}
