const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seed() {
  console.log('Seeding Gujarat data...');

  // Roles
  await prisma.$executeRaw`INSERT INTO "role" (role_id, name) VALUES (1, 'admin'), (2, 'customer') ON CONFLICT (role_id) DO NOTHING;`;

  // Cities
  const amh = await prisma.city.upsert({ where: { city_name: 'Ahmedabad' }, update: {}, create: { city_name: 'Ahmedabad' } });
  const sur = await prisma.city.upsert({ where: { city_name: 'Surat' }, update: {}, create: { city_name: 'Surat' } });
  const vad = await prisma.city.upsert({ where: { city_name: 'Vadodara' }, update: {}, create: { city_name: 'Vadodara' } });

  // Sizes
  const sz1 = await prisma.size.create({ data: { name: '10x20 ft' } });
  const sz2 = await prisma.size.create({ data: { name: '20x40 ft' } });
  const sz3 = await prisma.size.create({ data: { name: '40x80 ft' } });

  // Locations
  const loc1 = await prisma.location.create({ data: { location_name: 'Navrangpura', city_id: amh.city_id, pricing_premium: 0.15 } });
  const loc2 = await prisma.location.create({ data: { location_name: 'Satellite', city_id: amh.city_id, pricing_premium: 0.10 } });
  const loc3 = await prisma.location.create({ data: { location_name: 'Adajan', city_id: sur.city_id, pricing_premium: 0.12 } });
  const loc4 = await prisma.location.create({ data: { location_name: 'Alkapuri', city_id: vad.city_id, pricing_premium: 0.08 } });

  // Crossroads
  const cr1 = await prisma.crossroadDetails.create({ data: { crossroad_name: 'Paldi Cross Road', address: 'Paldi, Ahmedabad', location_id: loc1.location_id } });
  const cr2 = await prisma.crossroadDetails.create({ data: { crossroad_name: 'Vijay Char Rasta', address: 'Navrangpura, Ahmedabad', location_id: loc1.location_id } });
  const cr3 = await prisma.crossroadDetails.create({ data: { crossroad_name: 'Shivranjani Cross Road', address: 'Satellite, Ahmedabad', location_id: loc2.location_id } });
  const cr4 = await prisma.crossroadDetails.create({ data: { crossroad_name: 'VIP Road Junction', address: 'Adajan, Surat', location_id: loc3.location_id } });
  const cr5 = await prisma.crossroadDetails.create({ data: { crossroad_name: 'RC Dutt Road Cross', address: 'Alkapuri, Vadodara', location_id: loc4.location_id } });

  // Hoardings
  const hdgs = await Promise.all([
    prisma.hoarding.create({ data: { size_id: sz1.size_id, crossroad_id: cr1.crossroad_id, side: 'north', rate: 15000.00, is_available: true } }),
    prisma.hoarding.create({ data: { size_id: sz2.size_id, crossroad_id: cr1.crossroad_id, side: 'south', rate: 28000.00, is_available: true } }),
    prisma.hoarding.create({ data: { size_id: sz1.size_id, crossroad_id: cr2.crossroad_id, side: 'east', rate: 22000.00, is_available: true } }),
    prisma.hoarding.create({ data: { size_id: sz3.size_id, crossroad_id: cr2.crossroad_id, side: 'west', rate: 45000.00, is_available: true } }),
    prisma.hoarding.create({ data: { size_id: sz2.size_id, crossroad_id: cr3.crossroad_id, side: 'north', rate: 30000.00, is_available: true } }),
    prisma.hoarding.create({ data: { size_id: sz1.size_id, crossroad_id: cr3.crossroad_id, side: 'south', rate: 18000.00, is_available: true } }),
    prisma.hoarding.create({ data: { size_id: sz3.size_id, crossroad_id: cr4.crossroad_id, side: 'east', rate: 52000.00, is_available: true } }),
    prisma.hoarding.create({ data: { size_id: sz2.size_id, crossroad_id: cr4.crossroad_id, side: 'west', rate: 24000.00, is_available: true } }),
    prisma.hoarding.create({ data: { size_id: sz1.size_id, crossroad_id: cr5.crossroad_id, side: 'north', rate: 19500.00, is_available: true } }),
    prisma.hoarding.create({ data: { size_id: sz3.size_id, crossroad_id: cr5.crossroad_id, side: 'south', rate: 38000.00, is_available: true } })
  ]);

  // Users
  const user1 = await prisma.users.upsert({ where: { email: 'rahul.patel@gmail.com' }, update: {}, create: { username: 'rahul_patel', password: 'pwd', email: 'rahul.patel@gmail.com', phone_number: '9898121212', role_id: 2 } });
  const user2 = await prisma.users.upsert({ where: { email: 'priya.shah@gmail.com' }, update: {}, create: { username: 'priya_shah', password: 'pwd', email: 'priya.shah@gmail.com', phone_number: '9512345678', role_id: 2 } });
  const user3 = await prisma.users.upsert({ where: { email: 'amit.desai@gmail.com' }, update: {}, create: { username: 'amit_desai', password: 'pwd', email: 'amit.desai@gmail.com', phone_number: '9427112233', role_id: 2 } });
  
  // Bookings (3 out of 10)
  const b1 = await prisma.booking.create({ data: { user_id: user1.user_id, start_date: new Date('2025-06-01'), end_date: new Date('2025-06-30'), total_amount: 15000.00 } });
  const b2 = await prisma.booking.create({ data: { user_id: user2.user_id, start_date: new Date('2025-07-01'), end_date: new Date('2025-07-31'), total_amount: 28000.00 } });
  const b3 = await prisma.booking.create({ data: { user_id: user3.user_id, start_date: new Date('2025-08-01'), end_date: new Date('2025-08-31'), total_amount: 22000.00 } });

  // Track Status
  await prisma.trackStatus.create({ data: { booking_id: b1.booking_id, hoarding_id: hdgs[0].hoarding_id, status: 'completed' } });
  await prisma.trackStatus.create({ data: { booking_id: b2.booking_id, hoarding_id: hdgs[1].hoarding_id, status: 'pending' } });
  await prisma.trackStatus.create({ data: { booking_id: b3.booking_id, hoarding_id: hdgs[2].hoarding_id, status: 'active' } });

  // Payments
  await prisma.payment.create({ data: { booking_id: b1.booking_id, transaction_id: 'TXN-GJ-001-' + Date.now(), amount_paid: 15000.00, payment_method: 'UPI', transaction_status: 'success' } });
  await prisma.payment.create({ data: { booking_id: b2.booking_id, transaction_id: 'TXN-GJ-002-' + Date.now(), amount_paid: 28000.00, payment_method: 'Net Banking', transaction_status: 'success' } });
  await prisma.payment.create({ data: { booking_id: b3.booking_id, transaction_id: 'TXN-GJ-003-' + Date.now(), amount_paid: 22000.00, payment_method: 'UPI', transaction_status: 'pending' } });

  console.log('Gujarat seed data inserted successfully!');
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
}).finally(() => {
  prisma.$disconnect();
});
