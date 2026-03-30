"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// prisma/seed.ts
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding MubyeyiCare database...');
    // ── Admin user ───────────────────────────────────────────
    const adminHash = await bcryptjs_1.default.hash('Admin@1234', 12);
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
    console.log('✅ Admin user:', admin.phone);
    // ── Health worker ────────────────────────────────────────
    const workerHash = await bcryptjs_1.default.hash('Worker@1234', 12);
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
    console.log('✅ Health worker seeded');
    // ── Nutrition tips ───────────────────────────────────────
    const nutritionTips = [
        {
            ageGroup: 'NEWBORN',
            titleKin: 'Konka gusa',
            titleEn: 'Exclusive Breastfeeding',
            titleFr: 'Allaitement exclusif',
            contentKin: 'Ibibondo bya mbere 6 amezi, ha umwana wawe amata yawe gusa. Ntimuhane amazi cyangwa indyo indi.',
            contentEn: 'For the first 6 months, breastfeed your baby exclusively. No water or other foods are needed.',
            contentFr: 'Pendant les 6 premiers mois, allaitez exclusivement votre bébé.',
        },
        {
            ageGroup: 'EARLY_INFANT',
            titleKin: 'Indyo yongeye',
            titleEn: 'Complementary Feeding (6-12 months)',
            titleFr: 'Alimentation complémentaire (6-12 mois)',
            contentKin: 'Tangira guha umwana wawe ukayu woroheje, imbuto zavunwe, n\'imboga nk\'ibijumba. Komeza konka kugeza ameza 24.',
            contentEn: 'Start with soft porridge, mashed fruits like banana, and mashed vegetables like sweet potato. Continue breastfeeding until 24 months.',
            contentFr: 'Commencez par de la bouillie douce, des fruits écrasés et des légumes écrasés. Continuez l\'allaitement jusqu\'à 24 mois.',
        },
        {
            ageGroup: 'TODDLER',
            stage: 'POSTPARTUM',
            titleKin: 'Indyo y\'umwana w\'imyaka 1-3',
            titleEn: 'Toddler Nutrition (1-3 years)',
            titleFr: 'Nutrition des tout-petits (1-3 ans)',
            contentKin: 'Ha umwana wawe indyo zifite ibiterere, amasaka, inyama, amagi n\'amafi.',
            contentEn: 'Give your toddler diverse foods including cereals, legumes, meat, eggs, and fish for complete nutrition.',
            contentFr: 'Donnez à votre enfant des aliments variés incluant des céréales, légumineuses, viande, œufs et poisson.',
        },
    ];
    for (const tip of nutritionTips) {
        await prisma.nutritionTip.create({ data: tip });
    }
    console.log('✅ Nutrition tips seeded');
    // ── Health tips (Free tier) ──────────────────────────────
    await prisma.healthTip.createMany({
        skipDuplicates: true,
        data: [
            {
                weekNumber: 8,
                titleKin: 'Gusura muganga wa mbere',
                titleEn: 'First ANC Visit',
                titleFr: 'Première visite prénatale',
                contentKin: 'Iyi si igihe cyo gusura muganga wawe bwa mbere. Bazagupima uburemere, amaraso, n\'umuvuduko w\'amaraso.',
                contentEn: 'This is the time for your first ANC visit. Your weight, blood, and blood pressure will be checked.',
                contentFr: 'C\'est le moment de votre première visite prénatale. Votre poids, sang et tension artérielle seront vérifiés.',
                isPremium: false,
            },
            {
                weekNumber: 16,
                titleKin: 'Imikino y\'inda',
                titleEn: 'Baby Movement',
                titleFr: 'Mouvements du bébé',
                contentKin: 'Urebye ko umwana wawe akina mu nda? Gushobora gutangira kumva imikino ye hagati ya wiki ya 16-24.',
                contentEn: 'Feel your baby moving? You may start feeling movement between weeks 16-24.',
                contentFr: 'Vous sentez votre bébé bouger? Vous pouvez commencer à sentir les mouvements entre 16-24 semaines.',
                isPremium: false,
            },
        ],
    });
    console.log('✅ Health tips seeded');
    console.log('🌱 Seeding complete!');
}
main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map