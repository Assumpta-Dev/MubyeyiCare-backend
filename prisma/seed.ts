import fs from 'fs';
import dotenv from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

dotenv.config({
  path: fs.existsSync('.env') ? '.env' : '.env.example',
});

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding MubyeyiCare database...');

  // Seed an admin account for restricted insight endpoints and platform-level access.
  const adminHash = await bcrypt.hash('Admin@1234', 12);
  const admin = await prisma.user.upsert({
    where: { phone: '+250788000001' },
    update: {},
    create: {
      phone: '+250788000001',
      email: 'admin@mubyeyicare.rw',
      passwordHash: adminHash,
      role: 'ADMIN',
      preferredLang: 'KINYARWANDA',
      isVerified: true,
    },
  });
  console.log('Admin user:', admin.phone);

  // Seed a health worker account so specialist chat has a real worker to connect to.
  const workerHash = await bcrypt.hash('Worker@1234', 12);
  const workerUser = await prisma.user.upsert({
    where: { phone: '+250788000002' },
    update: {},
    create: {
      phone: '+250788000002',
      email: 'nurse.alice@mubyeyicare.rw',
      passwordHash: workerHash,
      role: 'HEALTH_WORKER',
      preferredLang: 'ENGLISH',
      isVerified: true,
    },
  });
  await prisma.healthWorker.upsert({
    where: { userId: workerUser.id },
    update: {},
    create: {
      userId: workerUser.id,
      firstName: 'Alice',
      lastName: 'Uwimana',
      specialization: 'Midwife',
      facilityName: 'Kigali University Teaching Hospital',
      district: 'Kigali',
      isAvailable: true,
    },
  });
  console.log('Health worker seeded');

  // Seed a mother account with profile data for most day-to-day product flows.
  const motherHash = await bcrypt.hash('Mother@1234', 12);
  const motherUser = await prisma.user.upsert({
    where: { email: 'mother@mubyeyicare.rw' },
    update: {
      phone: '+250799905272',
      passwordHash: motherHash,
      role: 'MOTHER',
      preferredLang: 'KINYARWANDA',
      isVerified: true,
    },
    create: {
      phone: '+250799905272',
      email: 'mother@mubyeyicare.rw',
      passwordHash: motherHash,
      role: 'MOTHER',
      preferredLang: 'KINYARWANDA',
      isVerified: true,
    },
  });

  const motherProfile = await prisma.mother.upsert({
    where: { userId: motherUser.id },
    update: {},
    create: {
      userId: motherUser.id,
      firstName: 'Aline',
      lastName: 'Mukamana',
      dateOfBirth: new Date('1998-04-11'),
      district: 'Gasabo',
      sector: 'Kimironko',
      isAdolescent: false,
      isUnplannedPreg: false,
    },
  });

  // Create one active pregnancy so symptom, ANC, and maternal health routes can be tested.
  await prisma.pregnancy.upsert({
    where: { id: '11111111-1111-1111-1111-111111111111' },
    update: {},
    create: {
      id: '11111111-1111-1111-1111-111111111111',
      motherId: motherProfile.id,
      estimatedDueDate: new Date('2026-11-10'),
      lastMenstrualPeriod: new Date('2026-02-01'),
      currentStage: 'SECOND_TRIMESTER',
      isActive: true,
      isHighRisk: false,
    },
  });

  // Create one child for the seeded mother so child routes have a ready-to-use record.
  const existingChild = await prisma.child.findFirst({
    where: {
      motherId: motherProfile.id,
      firstName: 'Ineza',
    },
  });

  if (!existingChild) {
    await prisma.child.create({
      data: {
        motherId: motherProfile.id,
        firstName: 'Ineza',
        dateOfBirth: new Date('2025-12-12'),
        gender: 'FEMALE',
        ageGroup: 'INFANT',
      },
    });
  }
  console.log('Mother and child seeded');

  // Seed reusable nutrition guidance content returned by the health endpoints.
  const nutritionTips = [
    {
      ageGroup: 'NEWBORN' as const,
      stage: 'FIRST_TRIMESTER' as const,
      titleKin: 'Kurya gacye gacye ariko kenshi',
      titleEn: 'Small meals in the first trimester',
      titleFr: 'Petits repas au premier trimestre',
      contentKin:
        'Niba ufite isesemi, gerageza kurya gacye gacye ariko kenshi kandi unywe amazi buhoro buhoro.',
      contentEn:
        'If you have nausea, eat small frequent meals and sip fluids slowly through the day.',
      contentFr:
        'Si vous avez des nausees, prenez de petits repas frequents et buvez lentement au cours de la journee.',
    },
    {
      ageGroup: 'NEWBORN' as const,
      stage: 'SECOND_TRIMESTER' as const,
      titleKin: 'Ongeraho indyo yubaka umubiri',
      titleEn: 'Add body-building foods in the second trimester',
      titleFr: 'Ajoutez des aliments riches au deuxieme trimestre',
      contentKin:
        'Kurya amagi, amata, ibishyimbo n imboga zifite intungamubiri bifasha umwana gukura neza.',
      contentEn:
        'Add eggs, milk, beans, and vegetables to help support healthy growth during the second trimester.',
      contentFr:
        'Ajoutez des oeufs, du lait, des haricots et des legumes pour soutenir une bonne croissance au deuxieme trimestre.',
    },
    {
      ageGroup: 'NEWBORN' as const,
      stage: 'THIRD_TRIMESTER' as const,
      titleKin: 'Ibyuma n amazi mu mezi ya nyuma',
      titleEn: 'Iron-rich foods and fluids in the third trimester',
      titleFr: 'Fer et hydratation au troisieme trimestre',
      contentKin:
        'Kurya indyo ikungahaye ku byuma no kunywa amazi bihagije bifasha mu mezi ya nyuma y inda.',
      contentEn:
        'Choose iron-rich foods and drink enough fluids during the last months of pregnancy.',
      contentFr:
        'Choisissez des aliments riches en fer et buvez suffisamment pendant les derniers mois de grossesse.',
    },
    {
      ageGroup: 'NEWBORN' as const,
      titleKin: 'Konka gusa',
      titleEn: 'Exclusive Breastfeeding',
      titleFr: 'Allaitement exclusif',
      contentKin:
        'Ibibondo bya mbere 6 amezi, ha umwana wawe amata yawe gusa. Ntimuhane amazi cyangwa indyo indi.',
      contentEn:
        'For the first 6 months, breastfeed your baby exclusively. No water or other foods are needed.',
      contentFr: 'Pendant les 6 premiers mois, allaitez exclusivement votre bebe.',
    },
    {
      ageGroup: 'INFANT' as const,
      titleKin: 'Konka no gukurikirana ibiro',
      titleEn: 'Breastfeeding and weight checks',
      titleFr: 'Allaitement et suivi du poids',
      contentKin:
        'Komeza konsa kandi ujye ukurikirana ibiro by umwana buri gihe kugira ngo ukure neza.',
      contentEn:
        'Continue breastfeeding and monitor the baby weight regularly to support healthy growth.',
      contentFr:
        'Continuez l allaitement et surveillez regulierement le poids du bebe pour une bonne croissance.',
    },
    {
      ageGroup: 'EARLY_INFANT' as const,
      titleKin: 'Indyo yongeye',
      titleEn: 'Complementary Feeding (6-12 months)',
      titleFr: 'Alimentation complementaire (6-12 mois)',
      contentKin:
        "Tangira guha umwana wawe ukayu woroheje, imbuto zavunwe, n'imboga nk'ibijumba. Komeza konka kugeza ameza 24.",
      contentEn:
        'Start with soft porridge, mashed fruits like banana, and mashed vegetables like sweet potato. Continue breastfeeding until 24 months.',
      contentFr:
        "Commencez par de la bouillie douce, des fruits ecrases et des legumes ecrases. Continuez l'allaitement jusqu'a 24 mois.",
    },
    {
      ageGroup: 'TODDLER' as const,
      stage: 'POSTPARTUM' as const,
      titleKin: "Indyo y'umwana w'imyaka 1-3",
      titleEn: 'Toddler Nutrition (1-3 years)',
      titleFr: 'Nutrition des tout-petits (1-3 ans)',
      contentKin: "Ha umwana wawe indyo zifite ibiterere, amasaka, inyama, amagi n'amafi.",
      contentEn:
        'Give your toddler diverse foods including cereals, legumes, meat, eggs, and fish for complete nutrition.',
      contentFr:
        'Donnez a votre enfant des aliments varies incluant des cereales, legumineuses, viande, oeufs et poisson.',
    },
  ];

  for (const tip of nutritionTips) {
    const existingTip = await prisma.nutritionTip.findFirst({
      where: {
        ageGroup: tip.ageGroup,
        titleEn: tip.titleEn,
      },
    });

    if (!existingTip) {
      await prisma.nutritionTip.create({ data: tip });
    }
  }
  console.log('Nutrition tips seeded');

  // Seed sample symptom logs and alerts so /health/alerts shows visible test data.
  const pregnancy = await prisma.pregnancy.findUnique({
    where: { id: '11111111-1111-1111-1111-111111111111' },
  });

  const seededChild = await prisma.child.findFirst({
    where: {
      motherId: motherProfile.id,
      firstName: 'Ineza',
    },
  });

  if (pregnancy) {
    const symptomLog = await prisma.symptomLog.upsert({
      where: { id: '44444444-4444-4444-4444-444444444444' },
      update: {},
      create: {
        id: '44444444-4444-4444-4444-444444444444',
        pregnancyId: pregnancy.id,
        symptoms: ['nausea'],
        severity: 'MEDIUM',
        notes: 'Seeded example for testing pregnancy alerts.',
      },
    });

    await prisma.healthAlert.upsert({
      where: { symptomLogId: symptomLog.id },
      update: {
        alertLevel: 'MEDIUM',
        message:
          'Nausea is common in early pregnancy. Try eating small, frequent meals and staying hydrated.',
        isResolved: false,
        pregnancyId: pregnancy.id,
      },
      create: {
        pregnancyId: pregnancy.id,
        symptomLogId: symptomLog.id,
        alertLevel: 'MEDIUM',
        message:
          'Nausea is common in early pregnancy. Try eating small, frequent meals and staying hydrated.',
        isResolved: false,
      },
    });
  }

  if (seededChild) {
    await prisma.healthAlert.upsert({
      where: { id: '55555555-5555-5555-5555-555555555555' },
      update: {
        childId: seededChild.id,
        alertLevel: 'HIGH',
        message:
          'Ineza may be wasted. Urgent nutrition support needed.',
        isResolved: false,
      },
      create: {
        id: '55555555-5555-5555-5555-555555555555',
        childId: seededChild.id,
        alertLevel: 'HIGH',
        message:
          'Ineza may be wasted. Urgent nutrition support needed.',
        isResolved: false,
      },
    });
  }
  console.log('Sample alerts seeded');

  // Seed free health tips so weekly tip endpoints return visible sample data.
  await prisma.healthTip.createMany({
    skipDuplicates: true,
    data: [
      {
        weekNumber: 8,
        titleKin: 'Gusura muganga wa mbere',
        titleEn: 'First ANC Visit',
        titleFr: 'Premiere visite prenatale',
        contentKin:
          "Iyi si igihe cyo gusura muganga wawe bwa mbere. Bazagupima uburemere, amaraso, n'umuvuduko w'amaraso.",
        contentEn:
          'This is the time for your first ANC visit. Your weight, blood, and blood pressure will be checked.',
        contentFr:
          "C'est le moment de votre premiere visite prenatale. Votre poids, sang et tension arterielle seront verifies.",
        isPremium: false,
      },
      {
        weekNumber: 16,
        titleKin: "Imikino y'inda",
        titleEn: 'Baby Movement',
        titleFr: 'Mouvements du bebe',
        contentKin:
          "Urebye ko umwana wawe akina mu nda? Gushobora gutangira kumva imikino ye hagati ya wiki ya 16-24.",
        contentEn:
          'Feel your baby moving? You may start feeling movement between weeks 16-24.',
        contentFr:
          'Vous sentez votre bebe bouger? Vous pouvez commencer a sentir les mouvements entre 16-24 semaines.',
        isPremium: false,
      },
    ],
  });
  console.log('Health tips seeded');

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
