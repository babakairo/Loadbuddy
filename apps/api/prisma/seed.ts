import { PrismaClient, Role, LoadStatus, BidStatus, VehicleType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// ─────────────────────────────────────────────────────────────
// Zimbabwe city routes data
// ─────────────────────────────────────────────────────────────
const ZIMBABWE_ROUTES = [
  { pickupCity: 'Harare', deliveryCity: 'Bulawayo', distanceKm: 439, estimatedHrs: 5.5 },
  { pickupCity: 'Bulawayo', deliveryCity: 'Harare', distanceKm: 439, estimatedHrs: 5.5 },
  { pickupCity: 'Harare', deliveryCity: 'Mutare', distanceKm: 263, estimatedHrs: 3.5 },
  { pickupCity: 'Mutare', deliveryCity: 'Harare', distanceKm: 263, estimatedHrs: 3.5 },
  { pickupCity: 'Harare', deliveryCity: 'Gweru', distanceKm: 275, estimatedHrs: 3.2 },
  { pickupCity: 'Gweru', deliveryCity: 'Harare', distanceKm: 275, estimatedHrs: 3.2 },
  { pickupCity: 'Harare', deliveryCity: 'Masvingo', distanceKm: 292, estimatedHrs: 3.5 },
  { pickupCity: 'Masvingo', deliveryCity: 'Harare', distanceKm: 292, estimatedHrs: 3.5 },
  { pickupCity: 'Harare', deliveryCity: 'Chinhoyi', distanceKm: 115, estimatedHrs: 1.5 },
  { pickupCity: 'Chinhoyi', deliveryCity: 'Harare', distanceKm: 115, estimatedHrs: 1.5 },
  { pickupCity: 'Harare', deliveryCity: 'Bindura', distanceKm: 88, estimatedHrs: 1.2 },
  { pickupCity: 'Bindura', deliveryCity: 'Harare', distanceKm: 88, estimatedHrs: 1.2 },
  { pickupCity: 'Bulawayo', deliveryCity: 'Gweru', distanceKm: 164, estimatedHrs: 2.2 },
  { pickupCity: 'Gweru', deliveryCity: 'Bulawayo', distanceKm: 164, estimatedHrs: 2.2 },
  { pickupCity: 'Bulawayo', deliveryCity: 'Masvingo', distanceKm: 287, estimatedHrs: 3.5 },
  { pickupCity: 'Masvingo', deliveryCity: 'Bulawayo', distanceKm: 287, estimatedHrs: 3.5 },
  { pickupCity: 'Bulawayo', deliveryCity: 'Beitbridge', distanceKm: 323, estimatedHrs: 4.0 },
  { pickupCity: 'Beitbridge', deliveryCity: 'Bulawayo', distanceKm: 323, estimatedHrs: 4.0 },
  { pickupCity: 'Harare', deliveryCity: 'Beitbridge', distanceKm: 580, estimatedHrs: 7.0 },
  { pickupCity: 'Beitbridge', deliveryCity: 'Harare', distanceKm: 580, estimatedHrs: 7.0 },
  { pickupCity: 'Harare', deliveryCity: 'Kwekwe', distanceKm: 224, estimatedHrs: 2.8 },
  { pickupCity: 'Kwekwe', deliveryCity: 'Harare', distanceKm: 224, estimatedHrs: 2.8 },
  { pickupCity: 'Harare', deliveryCity: 'Kadoma', distanceKm: 141, estimatedHrs: 1.8 },
  { pickupCity: 'Kadoma', deliveryCity: 'Harare', distanceKm: 141, estimatedHrs: 1.8 },
  { pickupCity: 'Mutare', deliveryCity: 'Masvingo', distanceKm: 331, estimatedHrs: 4.0 },
  { pickupCity: 'Masvingo', deliveryCity: 'Mutare', distanceKm: 331, estimatedHrs: 4.0 },
  { pickupCity: 'Harare', deliveryCity: 'Victoria Falls', distanceKm: 882, estimatedHrs: 10.0 },
  { pickupCity: 'Victoria Falls', deliveryCity: 'Harare', distanceKm: 882, estimatedHrs: 10.0 },
  { pickupCity: 'Bulawayo', deliveryCity: 'Victoria Falls', distanceKm: 440, estimatedHrs: 5.5 },
  { pickupCity: 'Victoria Falls', deliveryCity: 'Bulawayo', distanceKm: 440, estimatedHrs: 5.5 },
];

async function main() {
  if (process.env.NODE_ENV === 'production') {
    console.error('SEED BLOCKED: cannot run seed in production');
    process.exit(1);
  }

  console.log('🌱 Seeding Loadbuddy database...');

  // ── Routes ─────────────────────────────────────────────────
  console.log('  → Seeding Zimbabwe routes...');
  for (const route of ZIMBABWE_ROUTES) {
    await prisma.route.upsert({
      where: { pickupCity_deliveryCity: { pickupCity: route.pickupCity, deliveryCity: route.deliveryCity } },
      update: {},
      create: route,
    });
  }
  console.log(`  ✓ ${ZIMBABWE_ROUTES.length} routes seeded`);

  // ── Admin user ─────────────────────────────────────────────
  console.log('  → Seeding admin user...');
  const adminPassword = await bcrypt.hash('Admin@1234!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@loadbuddy.co.zw' },
    update: {},
    create: {
      email: 'admin@loadbuddy.co.zw',
      passwordHash: adminPassword,
      firstName: 'System',
      lastName: 'Admin',
      phone: '+263771000000',
      role: Role.ADMIN,
    },
  });
  console.log(`  ✓ Admin: admin@loadbuddy.co.zw / Admin@1234!`);

  // ── Shipper users ──────────────────────────────────────────
  console.log('  → Seeding shippers...');
  const shipperPassword = await bcrypt.hash('Shipper@1234!', 12);
  const shippers = await Promise.all([
    prisma.user.upsert({
      where: { email: 'tinashe@agroexports.co.zw' },
      update: {},
      create: {
        email: 'tinashe@agroexports.co.zw',
        passwordHash: shipperPassword,
        firstName: 'Tinashe',
        lastName: 'Moyo',
        phone: '+263771100001',
        role: Role.SHIPPER,
      },
    }),
    prisma.user.upsert({
      where: { email: 'chipo@buildmaster.co.zw' },
      update: {},
      create: {
        email: 'chipo@buildmaster.co.zw',
        passwordHash: shipperPassword,
        firstName: 'Chipo',
        lastName: 'Nhongo',
        phone: '+263771100002',
        role: Role.SHIPPER,
      },
    }),
    prisma.user.upsert({
      where: { email: 'simba@minesupply.co.zw' },
      update: {},
      create: {
        email: 'simba@minesupply.co.zw',
        passwordHash: shipperPassword,
        firstName: 'Simba',
        lastName: 'Dube',
        phone: '+263771100003',
        role: Role.SHIPPER,
      },
    }),
  ]);
  console.log(`  ✓ ${shippers.length} shippers seeded`);

  // ── Transporter users + profiles ──────────────────────────
  console.log('  → Seeding transporters...');
  const transporterPassword = await bcrypt.hash('Transporter@1234!', 12);

  const transporter1 = await prisma.user.upsert({
    where: { email: 'tatenda@fastfreight.co.zw' },
    update: {},
    create: {
      email: 'tatenda@fastfreight.co.zw',
      passwordHash: transporterPassword,
      firstName: 'Tatenda',
      lastName: 'Chirwa',
      phone: '+263773200001',
      role: Role.TRANSPORTER,
    },
  });

  const transporter2 = await prisma.user.upsert({
    where: { email: 'blessing@roadkinglogistics.co.zw' },
    update: {},
    create: {
      email: 'blessing@roadkinglogistics.co.zw',
      passwordHash: transporterPassword,
      firstName: 'Blessing',
      lastName: 'Mutasa',
      phone: '+263773200002',
      role: Role.TRANSPORTER,
    },
  });

  const transporter3 = await prisma.user.upsert({
    where: { email: 'rudo@zimhaul.co.zw' },
    update: {},
    create: {
      email: 'rudo@zimhaul.co.zw',
      passwordHash: transporterPassword,
      firstName: 'Rudo',
      lastName: 'Gumbo',
      phone: '+263773200003',
      role: Role.TRANSPORTER,
    },
  });

  // Transporter profiles
  await prisma.transporterProfile.upsert({
    where: { userId: transporter1.id },
    update: {},
    create: {
      userId: transporter1.id,
      companyName: 'Fast Freight Zimbabwe',
      vehicleType: VehicleType.FLATBED,
      vehicleCapacity: 30,
      licenseNumber: 'ZW-COM-2019-4421',
      isVerified: true,
      rating: 4.8,
      ratingCount: 47,
      totalDeliveries: 147,
      bio: 'Reliable bulk cargo transport across Zimbabwe. Specializing in Harare-Bulawayo corridor.',
    },
  });

  await prisma.transporterProfile.upsert({
    where: { userId: transporter2.id },
    update: {},
    create: {
      userId: transporter2.id,
      companyName: 'Road King Logistics',
      vehicleType: VehicleType.TIPPER,
      vehicleCapacity: 20,
      licenseNumber: 'ZW-COM-2020-7832',
      isVerified: true,
      rating: 4.5,
      ratingCount: 28,
      totalDeliveries: 89,
      bio: 'Mining and construction material transport. Operating out of Gweru.',
    },
  });

  await prisma.transporterProfile.upsert({
    where: { userId: transporter3.id },
    update: {},
    create: {
      userId: transporter3.id,
      companyName: 'Zim Haul Express',
      vehicleType: VehicleType.CURTAINSIDER,
      vehicleCapacity: 15,
      licenseNumber: 'ZW-COM-2021-3398',
      isVerified: false,
      rating: 0,
      ratingCount: 0,
      totalDeliveries: 3,
      bio: 'New but committed. Fast and reliable delivery services.',
    },
  });

  console.log(`  ✓ 3 transporters seeded`);

  // ── Sample loads ───────────────────────────────────────────
  console.log('  → Seeding sample loads...');
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const inTwoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const load1 = await prisma.load.create({
    data: {
      shipperId: shippers[0].id,
      pickupCity: 'Harare',
      deliveryCity: 'Bulawayo',
      tonnage: 10,
      description: 'Maize grain in 50kg bags, 200 bags total. Requires careful handling.',
      cargoType: 'Agricultural Produce',
      budget: 1200,
      pickupDate: nextWeek,
      deliveryDeadline: new Date(nextWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
      status: LoadStatus.BIDDING,
      contactPhone: '+263771100001',
    },
  });

  await prisma.loadStatusHistory.create({
    data: {
      loadId: load1.id,
      fromStatus: null,
      toStatus: LoadStatus.OPEN,
      changedById: shippers[0].id,
    },
  });
  await prisma.loadStatusHistory.create({
    data: {
      loadId: load1.id,
      fromStatus: LoadStatus.OPEN,
      toStatus: LoadStatus.BIDDING,
      changedById: shippers[0].id,
    },
  });

  const load2 = await prisma.load.create({
    data: {
      shipperId: shippers[1].id,
      pickupCity: 'Bulawayo',
      deliveryCity: 'Harare',
      tonnage: 25,
      description: 'Steel construction beams and rebar. Must use flatbed or lowbed vehicle.',
      cargoType: 'Construction Materials',
      budget: 2800,
      pickupDate: inTwoWeeks,
      deliveryDeadline: new Date(inTwoWeeks.getTime() + 3 * 24 * 60 * 60 * 1000),
      status: LoadStatus.OPEN,
      contactPhone: '+263771100002',
    },
  });

  await prisma.loadStatusHistory.create({
    data: {
      loadId: load2.id,
      fromStatus: null,
      toStatus: LoadStatus.OPEN,
      changedById: shippers[1].id,
    },
  });

  const load3 = await prisma.load.create({
    data: {
      shipperId: shippers[2].id,
      pickupCity: 'Gweru',
      deliveryCity: 'Harare',
      tonnage: 15,
      description: 'Mining equipment - drill bits and safety gear. Fragile components.',
      cargoType: 'Mining Equipment',
      budget: 950,
      pickupDate: nextWeek,
      deliveryDeadline: new Date(nextWeek.getTime() + 24 * 60 * 60 * 1000),
      status: LoadStatus.ASSIGNED,
      assignedBidId: 'placeholder',
      contactPhone: '+263771100003',
    },
  });

  // Create a bid and assign it to load3
  const bid3 = await prisma.bid.create({
    data: {
      loadId: load3.id,
      transporterId: transporter1.id,
      proposedPrice: 900,
      proposedPickupDate: nextWeek,
      note: 'Have done similar mining equipment runs before. Can arrange proper securing.',
      status: BidStatus.ACCEPTED,
    },
  });

  await prisma.load.update({
    where: { id: load3.id },
    data: { assignedBidId: bid3.id },
  });

  // Bids on load1 (BIDDING status)
  await prisma.bid.createMany({
    data: [
      {
        loadId: load1.id,
        transporterId: transporter1.id,
        proposedPrice: 1100,
        proposedPickupDate: nextWeek,
        note: 'Experienced with grain transport. Will provide moisture-proof covering.',
        status: BidStatus.PENDING,
      },
      {
        loadId: load1.id,
        transporterId: transporter2.id,
        proposedPrice: 1050,
        proposedPickupDate: new Date(nextWeek.getTime() + 24 * 60 * 60 * 1000),
        note: 'Can do it for $1,050. Reliable and fast delivery.',
        status: BidStatus.PENDING,
      },
    ],
  });

  // A delivered load for analytics
  const load4 = await prisma.load.create({
    data: {
      shipperId: shippers[0].id,
      pickupCity: 'Harare',
      deliveryCity: 'Mutare',
      tonnage: 8,
      description: 'FMCG goods — groceries and household products.',
      cargoType: 'FMCG',
      budget: 650,
      pickupDate: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
      deliveryDeadline: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000),
      status: LoadStatus.DELIVERED,
    },
  });

  const bid4 = await prisma.bid.create({
    data: {
      loadId: load4.id,
      transporterId: transporter2.id,
      proposedPrice: 620,
      proposedPickupDate: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
      status: BidStatus.ACCEPTED,
    },
  });

  await prisma.load.update({
    where: { id: load4.id },
    data: { assignedBidId: bid4.id },
  });

  console.log(`  ✓ 4 sample loads seeded with bids`);

  console.log(`
╔═══════════════════════════════════════════════════╗
║           LOADBUDDY SEED COMPLETE                 ║
╠═══════════════════════════════════════════════════╣
║  ADMIN                                            ║
║    admin@loadbuddy.co.zw / Admin@1234!            ║
╠═══════════════════════════════════════════════════╣
║  SHIPPERS                                         ║
║    tinashe@agroexports.co.zw / Shipper@1234!      ║
║    chipo@buildmaster.co.zw / Shipper@1234!        ║
║    simba@minesupply.co.zw / Shipper@1234!         ║
╠═══════════════════════════════════════════════════╣
║  TRANSPORTERS                                     ║
║    tatenda@fastfreight.co.zw / Transporter@1234!  ║
║    blessing@roadkinglogistics.co.zw               ║
║    rudo@zimhaul.co.zw                             ║
╚═══════════════════════════════════════════════════╝
  `);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
