import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.table.deleteMany();
  await prisma.vIPRoom.deleteMany();

  // ==========================================
  // Seed Menu Items
  // ==========================================
  const menuItems = await Promise.all([
    prisma.menuItem.create({
      data: { name: 'Lobster Thermidor', price: 28.00, category: 'Seafood' },
    }),
    prisma.menuItem.create({
      data: { name: 'Grilled Chicken', price: 28.00, category: 'Main Course' },
    }),
    prisma.menuItem.create({
      data: { name: 'Margherita Pizza', price: 28.00, category: 'Pizza' },
    }),
    prisma.menuItem.create({
      data: { name: 'Caesar Salad', price: 28.00, category: 'Salad' },
    }),
    prisma.menuItem.create({
      data: { name: 'Nasi Goreng Spesial', price: 35.00, category: 'Indonesian' },
    }),
    prisma.menuItem.create({
      data: { name: 'Es Teh Manis', price: 8.00, category: 'Minuman' },
    }),
    prisma.menuItem.create({
      data: { name: 'Sate Ayam', price: 22.00, category: 'Indonesian' },
    }),
    prisma.menuItem.create({
      data: { name: 'Nasi Putih', price: 5.00, category: 'Side Dish' },
    }),
    prisma.menuItem.create({
      data: { name: 'Wagyu Steak', price: 85.00, category: 'Steak' },
    }),
    prisma.menuItem.create({
      data: { name: 'Truffle Fries', price: 25.00, category: 'Side Dish' },
    }),
    prisma.menuItem.create({
      data: { name: 'Mie Goreng', price: 18.00, category: 'Indonesian' },
    }),
    prisma.menuItem.create({
      data: { name: 'Tom Yum Soup', price: 32.00, category: 'Soup' },
    }),
    prisma.menuItem.create({
      data: { name: 'Es Jeruk', price: 10.00, category: 'Minuman' },
    }),
    prisma.menuItem.create({
      data: { name: 'Cappuccino', price: 22.00, category: 'Minuman' },
    }),
    prisma.menuItem.create({
      data: { name: 'Tiramisu', price: 35.00, category: 'Dessert' },
    }),
  ]);

  console.log(`✅ ${menuItems.length} menu items created`);

  // ==========================================
  // Seed Tables
  // ==========================================
  const tables = [];
  for (let i = 1; i <= 20; i++) {
    const status = i <= 12 ? 'AVAILABLE' as const :
                   i <= 16 ? 'OCCUPIED' as const :
                   i <= 18 ? 'RESERVED' as const : 'MAINTENANCE' as const;
    tables.push(
      prisma.table.create({
        data: {
          number: i,
          capacity: i <= 10 ? 4 : i <= 16 ? 6 : 8,
          status,
        },
      })
    );
  }
  await Promise.all(tables);
  console.log(`✅ 20 tables created`);

  // ==========================================
  // Seed VIP Rooms
  // ==========================================
  const vipRooms = await Promise.all([
    prisma.vIPRoom.create({
      data: {
        name: 'VIP Room 01',
        capacity: 10,
        pricePerHour: 150000,
        status: 'AVAILABLE',
        description: 'Ruangan eksklusif dengan view taman, dilengkapi sound system premium.',
      },
    }),
    prisma.vIPRoom.create({
      data: {
        name: 'VIP Room 02',
        capacity: 8,
        pricePerHour: 120000,
        status: 'OCCUPIED',
        description: 'Ruangan cozy dengan dekorasi modern, cocok untuk meeting bisnis.',
      },
    }),
    prisma.vIPRoom.create({
      data: {
        name: 'VIP Room 03',
        capacity: 15,
        pricePerHour: 200000,
        status: 'RESERVED',
        description: 'Ruangan besar untuk acara keluarga dengan karaoke dan LED screen.',
      },
    }),
    prisma.vIPRoom.create({
      data: {
        name: 'VIP Room 04',
        capacity: 6,
        pricePerHour: 100000,
        status: 'AVAILABLE',
        description: 'Ruangan intimate untuk dinner romantis dengan suasana tenang.',
      },
    }),
    prisma.vIPRoom.create({
      data: {
        name: 'VIP Room 05',
        capacity: 20,
        pricePerHour: 250000,
        status: 'AVAILABLE',
        description: 'Ballroom mini untuk pesta ulang tahun atau gathering.',
      },
    }),
  ]);
  console.log(`✅ ${vipRooms.length} VIP rooms created`);

  // ==========================================
  // Seed Orders
  // ==========================================
  const orders = [
    {
      status: 'PREPARING' as const,
      type: 'VIP_ROOM' as const,
      tableOrRoom: 'VIP Room 08',
      guests: 12,
      staffName: 'John Doe',
      items: [
        { name: 'Lobster Thermidor', qty: 2, price: 28.00, menuItemId: menuItems[0].id },
        { name: 'Grilled Chicken', qty: 2, price: 28.00, menuItemId: menuItems[1].id },
      ],
    },
    {
      status: 'READY' as const,
      type: 'TAKE_AWAY' as const,
      tableOrRoom: 'Take Away',
      staffName: 'John Doe',
      items: [
        { name: 'Grilled Chicken', qty: 2, price: 28.00, menuItemId: menuItems[1].id },
        { name: 'Margherita Pizza', qty: 2, price: 28.00, menuItemId: menuItems[2].id },
      ],
    },
    {
      status: 'PENDING' as const,
      type: 'TABLE' as const,
      tableOrRoom: 'Meja 08',
      guests: 8,
      staffName: 'John Doe',
      items: [
        { name: 'Caesar Salad', qty: 2, price: 28.00, menuItemId: menuItems[3].id },
        { name: 'Grilled Chicken', qty: 2, price: 28.00, menuItemId: menuItems[1].id },
      ],
    },
    {
      status: 'PREPARING' as const,
      type: 'ONLINE' as const,
      tableOrRoom: 'Online',
      staffName: 'Jane Smith',
      items: [
        { name: 'Nasi Goreng Spesial', qty: 1, price: 35.00, menuItemId: menuItems[4].id },
        { name: 'Es Teh Manis', qty: 2, price: 8.00, menuItemId: menuItems[5].id },
      ],
    },
    {
      status: 'READY' as const,
      type: 'TABLE' as const,
      tableOrRoom: 'Meja 12',
      guests: 4,
      staffName: 'Ahmad',
      items: [
        { name: 'Sate Ayam', qty: 3, price: 22.00, menuItemId: menuItems[6].id },
        { name: 'Nasi Putih', qty: 3, price: 5.00, menuItemId: menuItems[7].id },
      ],
    },
    {
      status: 'PENDING' as const,
      type: 'VIP_ROOM' as const,
      tableOrRoom: 'VIP Room 02',
      guests: 6,
      staffName: 'Budi',
      items: [
        { name: 'Wagyu Steak', qty: 2, price: 85.00, menuItemId: menuItems[8].id },
        { name: 'Truffle Fries', qty: 2, price: 25.00, menuItemId: menuItems[9].id },
      ],
    },
  ];

  for (const orderData of orders) {
    const { items, ...rest } = orderData;
    await prisma.order.create({
      data: {
        ...rest,
        items: {
          create: items,
        },
      },
    });
  }

  console.log(`✅ ${orders.length} orders created`);

  // Add some completed orders for today stats
  for (let i = 0; i < 5; i++) {
    await prisma.order.create({
      data: {
        status: 'COMPLETED',
        type: 'TABLE',
        tableOrRoom: `Meja ${i + 1}`,
        staffName: 'Admin',
        items: {
          create: [
            { name: menuItems[i % menuItems.length].name, qty: 2, price: menuItems[i % menuItems.length].price, menuItemId: menuItems[i % menuItems.length].id },
            { name: menuItems[(i + 3) % menuItems.length].name, qty: 1, price: menuItems[(i + 3) % menuItems.length].price, menuItemId: menuItems[(i + 3) % menuItems.length].id },
          ],
        },
      },
    });
  }

  console.log('✅ 5 completed orders created for today stats');

  // ==========================================
  // Seed Notifications
  // ==========================================
  await prisma.notification.deleteMany();
  await Promise.all([
    prisma.notification.create({
      data: {
        type: 'ORDER',
        title: 'Pesanan baru masuk',
        message: 'Pesanan #006 dari Meja 08 menunggu konfirmasi.',
      },
    }),
    prisma.notification.create({
      data: {
        type: 'ORDER',
        title: 'Pesanan siap disajikan',
        message: 'Pesanan #005 untuk Meja 12 sudah siap.',
      },
    }),
    prisma.notification.create({
      data: {
        type: 'VIP_ROOM',
        title: 'Reservasi VIP Room 03',
        message: 'VIP Room 03 akan digunakan pukul 19:00 hari ini.',
      },
    }),
    prisma.notification.create({
      data: {
        type: 'TABLE',
        title: 'Meja 19 Maintenance',
        message: 'Meja 19 sedang dalam perbaikan.',
        isRead: true,
      },
    }),
    prisma.notification.create({
      data: {
        type: 'SYSTEM',
        title: 'Sistem diperbarui',
        message: 'POS System telah diperbarui ke versi terbaru.',
        isRead: true,
      },
    }),
  ]);
  console.log('✅ 5 notifications created');

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
