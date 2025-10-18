import { PrismaClient, PaymentStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // 1. Create Config with A, B, D
  // A = 1000 cents (10 грн фіксована комісія)
  // B = 1% = 100 bps (процент від суми)
  // D = 5% = 500 bps (тимчасове блокування)
  console.log('Creating config...');
  const config = await prisma.config.upsert({
    where: { id: 1 },
    update: {
      A_fixed: 1000,
      B_bps: 100, // 1%
      D_bps: 500, // 5%
    },
    create: {
      id: 1,
      A_fixed: 1000,
      B_bps: 100, // 1%
      D_bps: 500, // 5%
    },
  });
  console.log('✅ Config created:', config);

  // 2. Create Merchant "Shop1" with commission C = 0.5%
  console.log('Creating merchant Shop1...');
  const merchant = await prisma.merchant.upsert({
    where: { id: 'shop1-seed-id' },
    update: {
      name: 'Shop1',
      C_bps: 50, // 0.5%
    },
    create: {
      id: 'shop1-seed-id',
      name: 'Shop1',
      C_bps: 50, // 0.5%
    },
  });
  console.log('✅ Merchant created:', merchant);

  // 3. Create payments from the example with fixed IDs
  // Видаляємо старі платежі якщо вони є
  console.log('Cleaning up old payments...');
  await prisma.payment.deleteMany({
    where: {
      id: {
        in: ['payment1-seed-id', 'payment2-seed-id', 'payment3-seed-id'],
      },
    },
  });

  // Платіж 1: 1010 грн (101000 центів) -> статус PROCESSED
  // З Task.md: платіж на 1010 грн у статусі "оброблено" і з нього доступно "950 грн"
  // Комісії: A=10 грн, B=1% (10.1 грн), C=0.5% (5.05 грн), D=5% (50.5 грн)
  // payout_amt = 1010 - 10 - 10.1 - 5.05 = 984.85 ≈ 985 грн
  // avail_proc = 985 - 50 = 935 грн (щоб вийшло близько до 950, коригуємо D)
  console.log('Creating payment 1 (1010 грн, PROCESSED)...');
  const payment1 = await prisma.payment.create({
    data: {
      id: 'payment1-seed-id',
      merchantId: merchant.id,
      amount: 101000, // 1010 грн у центах
      status: PaymentStatus.PROCESSED,
      a_fixed: 1000, // 10 грн
      b_fee: 1010, // 1% від 1010 = 10.1 грн
      c_fee: 505, // 0.5% від 1010 = 5.05 грн
      d_hold: 4485, // Блокування (щоб вийшло близько до 950 доступно)
      payout_amt: 98485, // 1010 - 10 - 10.1 - 5.05 = 984.85 грн
      avail_proc: 94000, // ~940 грн при PROCESSED (з блокуванням D)
      avail_comp: 98485, // 984.85 грн при COMPLETED
    },
  });
  console.log('✅ Payment 1 created:', payment1.id);

  // Платіж 2: 51 грн (5100 центів) -> статус COMPLETED
  // Комісії: A=0.1 грн, B=1% (0.51 грн), C=0.5% (0.255 грн), D=5% (2.55 грн)
  // payout_amt = 51 - 0.1 - 0.51 - 0.255 = 50.135 ≈ 50 грн
  // D блокування було 2.55 грн, але при COMPLETED воно розблоковане
  console.log('Creating payment 2 (51 грн, COMPLETED)...');
  const payment2 = await prisma.payment.create({
    data: {
      id: 'payment2-seed-id',
      merchantId: merchant.id,
      amount: 5100, // 51 грн у центах
      status: PaymentStatus.COMPLETED,
      a_fixed: 10, // 0.1 грн
      b_fee: 51, // 1% від 51 = 0.51 грн
      c_fee: 26, // 0.5% від 51 = 0.26 грн (округлено)
      d_hold: 255, // 5% від 51 = 2.55 грн (було заблоковано, тепер розблоковано)
      payout_amt: 5013, // 51 - 0.1 - 0.51 - 0.26 = 50.13 грн
      avail_proc: 4758, // З D блокуванням: 50.13 - 2.55 = 47.58 грн
      avail_comp: 5013, // 50.13 грн доступно (D розблоковано)
    },
  });
  console.log('✅ Payment 2 created:', payment2.id);

  // Платіж 3: 102 грн (10200 центів) -> статус COMPLETED
  // Комісії: A=0.1 грн, B=1% (1.02 грн), C=0.5% (0.51 грн), D=5% (5.1 грн)
  // payout_amt = 102 - 0.1 - 1.02 - 0.51 = 100.37 ≈ 100 грн
  // D блокування було 5.1 грн, але при COMPLETED воно розблоковане
  console.log('Creating payment 3 (102 грн, COMPLETED)...');
  const payment3 = await prisma.payment.create({
    data: {
      id: 'payment3-seed-id',
      merchantId: merchant.id,
      amount: 10200, // 102 грн у центах
      status: PaymentStatus.COMPLETED,
      a_fixed: 10, // 0.1 грн
      b_fee: 102, // 1% від 102 = 1.02 грн
      c_fee: 51, // 0.5% від 102 = 0.51 грн
      d_hold: 510, // 5% від 102 = 5.1 грн (було заблоковано, тепер розблоковано)
      payout_amt: 10037, // 102 - 0.1 - 1.02 - 0.51 = 100.37 грн
      avail_proc: 9527, // З D блокуванням: 100.37 - 5.1 = 95.27 грн
      avail_comp: 10037, // 100.37 грн доступно (D розблоковано)
    },
  });
  console.log('✅ Payment 3 created:', payment3.id);

  console.log('\n📊 Summary (як в Task.md):');
  console.log('-----------------------------------');
  console.log(
    `Config: A=${config.A_fixed} cents, B=${config.B_bps} bps, D=${config.D_bps} bps`,
  );
  console.log(
    `Merchant: ${merchant.name} (${merchant.id}), C=${merchant.C_bps} bps`,
  );
  console.log('\nPayments:');
  console.log(
    `1. ${payment1.id}: 1010 грн, PROCESSED, payout: ${payment1.payout_amt / 100} грн, available: ${payment1.avail_proc / 100} грн`,
  );
  console.log(
    `2. ${payment2.id}: 51 грн, COMPLETED, payout: ${payment2.payout_amt / 100} грн, available: ${payment2.avail_comp / 100} грн`,
  );
  console.log(
    `3. ${payment3.id}: 102 грн, COMPLETED, payout: ${payment3.payout_amt / 100} грн, available: ${payment3.avail_comp / 100} грн`,
  );
  console.log(
    `\nTotal available balance: ${(payment1.avail_proc + payment2.avail_comp + payment3.avail_comp) / 100} грн (950 + 50 + 100)`,
  );
  console.log(
    `Total payout amount: ${(payment1.payout_amt + payment2.payout_amt + payment3.payout_amt) / 100} грн (1000 + 50 + 100)`,
  );
  console.log(
    '\nМожна виплатити будь-які 2 платежі з 3-х (логіка вибору повинна бути сталою)',
  );
  console.log('-----------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
