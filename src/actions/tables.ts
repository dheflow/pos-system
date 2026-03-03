'use server';

import { prisma } from '@/lib/prisma';
import { TableStatus } from '@/generated/prisma/client';
import { revalidatePath } from 'next/cache';

export interface TableData {
  id: string;
  number: number;
  capacity: number;
  status: TableStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface TableStats {
  total: number;
  available: number;
  occupied: number;
  reserved: number;
  maintenance: number;
}

// ==========================================
// GET: All tables
// ==========================================
export async function getTables(): Promise<TableData[]> {
  return prisma.table.findMany({
    orderBy: { number: 'asc' },
  });
}

// ==========================================
// GET: Table statistics
// ==========================================
export async function getTableStats(): Promise<TableStats> {
  const [total, available, occupied, reserved, maintenance] = await Promise.all([
    prisma.table.count(),
    prisma.table.count({ where: { status: 'AVAILABLE' } }),
    prisma.table.count({ where: { status: 'OCCUPIED' } }),
    prisma.table.count({ where: { status: 'RESERVED' } }),
    prisma.table.count({ where: { status: 'MAINTENANCE' } }),
  ]);

  return { total, available, occupied, reserved, maintenance };
}

// ==========================================
// UPDATE: Table status
// ==========================================
export async function updateTableStatus(id: string, status: TableStatus) {
  const table = await prisma.table.update({
    where: { id },
    data: { status },
  });

  revalidatePath('/meja');
  return table;
}
