'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export interface NotificationData {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

// ==========================================
// GET: Recent notifications (last 20)
// ==========================================
export async function getNotifications(): Promise<NotificationData[]> {
  return prisma.notification.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
}

// ==========================================
// GET: Unread notification count
// ==========================================
export async function getUnreadCount(): Promise<number> {
  return prisma.notification.count({
    where: { isRead: false },
  });
}

// ==========================================
// UPDATE: Mark a single notification as read
// ==========================================
export async function markAsRead(id: string) {
  await prisma.notification.update({
    where: { id },
    data: { isRead: true },
  });

  revalidatePath('/');
}

// ==========================================
// UPDATE: Mark all notifications as read
// ==========================================
export async function markAllAsRead() {
  await prisma.notification.updateMany({
    where: { isRead: false },
    data: { isRead: true },
  });

  revalidatePath('/');
}
