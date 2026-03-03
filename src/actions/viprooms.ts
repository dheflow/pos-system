'use server';

import { prisma } from '@/lib/prisma';
import { VIPRoomStatus } from '@/generated/prisma/client';
import { revalidatePath } from 'next/cache';

export interface VIPRoomData {
  id: string;
  name: string;
  capacity: number;
  pricePerHour: number;
  status: VIPRoomStatus;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface VIPRoomStats {
  total: number;
  available: number;
  occupied: number;
  reserved: number;
}

// ==========================================
// GET: All VIP rooms
// ==========================================
export async function getVIPRooms(): Promise<VIPRoomData[]> {
  return prisma.vIPRoom.findMany({
    orderBy: { name: 'asc' },
  });
}

// ==========================================
// GET: VIP Room statistics
// ==========================================
export async function getVIPRoomStats(): Promise<VIPRoomStats> {
  const [total, available, occupied, reserved] = await Promise.all([
    prisma.vIPRoom.count(),
    prisma.vIPRoom.count({ where: { status: 'AVAILABLE' } }),
    prisma.vIPRoom.count({ where: { status: 'OCCUPIED' } }),
    prisma.vIPRoom.count({ where: { status: 'RESERVED' } }),
  ]);

  return { total, available, occupied, reserved };
}

// ==========================================
// UPDATE: VIP Room status
// ==========================================
export async function updateVIPRoomStatus(id: string, status: VIPRoomStatus) {
  const room = await prisma.vIPRoom.update({
    where: { id },
    data: { status },
  });

  revalidatePath('/ruang-vip');
  return room;
}
