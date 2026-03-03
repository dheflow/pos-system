'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export interface MenuItemData {
  id: string;
  name: string;
  price: number;
  category: string;
  available: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ==========================================
// GET: Menu Items with optional category filter
// ==========================================
export async function getMenuItems(category?: string): Promise<MenuItemData[]> {
  const items = await prisma.menuItem.findMany({
    where: category && category !== 'Semua' ? { category } : undefined,
    orderBy: { category: 'asc' },
  });
  return items;
}

// ==========================================
// GET: Unique menu categories
// ==========================================
export async function getMenuCategories(): Promise<string[]> {
  const items = await prisma.menuItem.findMany({
    select: { category: true },
    distinct: ['category'],
    orderBy: { category: 'asc' },
  });
  return items.map((i) => i.category);
}

// ==========================================
// GET: Menu stats
// ==========================================
export async function getMenuStats() {
  const [total, available, categories] = await Promise.all([
    prisma.menuItem.count(),
    prisma.menuItem.count({ where: { available: true } }),
    prisma.menuItem.findMany({
      select: { category: true },
      distinct: ['category'],
    }),
  ]);

  return { total, available, unavailable: total - available, categories: categories.length };
}

// ==========================================
// CREATE: New menu item
// ==========================================
export async function createMenuItem(data: {
  name: string;
  price: number;
  category: string;
}) {
  const item = await prisma.menuItem.create({ data });
  revalidatePath('/menu');
  return item;
}

// ==========================================
// UPDATE: Menu item
// ==========================================
export async function updateMenuItem(
  id: string,
  data: { name?: string; price?: number; category?: string }
) {
  const item = await prisma.menuItem.update({
    where: { id },
    data,
  });
  revalidatePath('/menu');
  return item;
}

// ==========================================
// TOGGLE: Menu availability
// ==========================================
export async function toggleMenuAvailability(id: string) {
  const item = await prisma.menuItem.findUnique({ where: { id } });
  if (!item) throw new Error('Menu item not found');

  const updated = await prisma.menuItem.update({
    where: { id },
    data: { available: !item.available },
  });

  revalidatePath('/menu');
  return updated;
}

// ==========================================
// DELETE: Menu item
// ==========================================
export async function deleteMenuItem(id: string) {
  await prisma.menuItem.delete({ where: { id } });
  revalidatePath('/menu');
}
