import "dotenv/config";
import { PrismaClient, CategoryType, PlanInterval } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL or DIRECT_URL must be set to run seed");
}

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

const DEFAULT_PLANS = [
  {
    name: "Free",
    slug: "free",
    description: "แพ็กเกจเริ่มต้นสำหรับจัดการการเงินส่วนบุคคล",
    price: "0.00",
    currency: "THB",
    billingInterval: PlanInterval.MONTHLY,
    maxWallets: 2,
    maxTransactions: 100,
    features: {
      budgets: true,
      savingsGoals: true,
      recurringTransactions: false,
      exportCsv: false,
      advancedAnalytics: false,
    },
  },
  {
    name: "Pro รายเดือน",
    slug: "pro-monthly",
    description: "ปลดล็อกกระเป๋าเงินและรายการไม่จำกัด พร้อมรายงานวิเคราะห์ขั้นสูง",
    price: "149.00",
    currency: "THB",
    billingInterval: PlanInterval.MONTHLY,
    maxWallets: null,
    maxTransactions: null,
    features: {
      budgets: true,
      savingsGoals: true,
      recurringTransactions: true,
      exportCsv: true,
      advancedAnalytics: true,
    },
  },
  {
    name: "Pro รายปี",
    slug: "pro-yearly",
    description: "ประหยัดกว่าเดิมสำหรับสมาชิกแบบรายปี ครบทุกฟีเจอร์",
    price: "1490.00",
    currency: "THB",
    billingInterval: PlanInterval.YEARLY,
    maxWallets: null,
    maxTransactions: null,
    features: {
      budgets: true,
      savingsGoals: true,
      recurringTransactions: true,
      exportCsv: true,
      advancedAnalytics: true,
    },
  },
] as const;

const DEFAULT_CATEGORIES: Array<{
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
}> = [
  // Income
  { name: "เงินเดือน", type: CategoryType.INCOME, icon: "briefcase", color: "#16A34A" },
  { name: "โบนัส", type: CategoryType.INCOME, icon: "gift", color: "#15803D" },
  { name: "รายได้เสริม", type: CategoryType.INCOME, icon: "sparkles", color: "#22C55E" },
  { name: "ธุรกิจส่วนตัว", type: CategoryType.INCOME, icon: "store", color: "#10B981" },
  { name: "ดอกเบี้ยและเงินปันผล", type: CategoryType.INCOME, icon: "trending-up", color: "#059669" },
  { name: "รายรับอื่นๆ", type: CategoryType.INCOME, icon: "plus-circle", color: "#0D9488" },

  // Expense
  { name: "อาหารและเครื่องดื่ม", type: CategoryType.EXPENSE, icon: "utensils", color: "#DC2626" },
  { name: "การเดินทาง", type: CategoryType.EXPENSE, icon: "car", color: "#EA580C" },
  { name: "ที่อยู่อาศัย", type: CategoryType.EXPENSE, icon: "home", color: "#D97706" },
  { name: "ค่าน้ำ-ค่าไฟ-อินเทอร์เน็ต", type: CategoryType.EXPENSE, icon: "zap", color: "#CA8A04" },
  { name: "ช้อปปิ้ง", type: CategoryType.EXPENSE, icon: "shopping-bag", color: "#E11D48" },
  { name: "สุขภาพและการแพทย์", type: CategoryType.EXPENSE, icon: "heart-pulse", color: "#DB2777" },
  { name: "การศึกษา", type: CategoryType.EXPENSE, icon: "graduation-cap", color: "#7C3AED" },
  { name: "ความบันเทิง", type: CategoryType.EXPENSE, icon: "film", color: "#9333EA" },
  { name: "ประกันและภาษี", type: CategoryType.EXPENSE, icon: "shield-check", color: "#4F46E5" },
  { name: "ผ่อนชำระและหนี้สิน", type: CategoryType.EXPENSE, icon: "credit-card", color: "#2563EB" },
  { name: "รายจ่ายอื่นๆ", type: CategoryType.EXPENSE, icon: "more-horizontal", color: "#64748B" },
];

const DEFAULT_APP_SETTINGS = [
  {
    key: "maintenance_mode",
    value: { enabled: false },
    description: "เปิด/ปิดโหมดปิดปรับปรุงระบบ",
  },
  {
    key: "default_currency",
    value: { currency: "THB" },
    description: "สกุลเงินเริ่มต้นของระบบ",
  },
  {
    key: "default_language",
    value: { language: "th" },
    description: "ภาษาเริ่มต้นของระบบ",
  },
  {
    key: "registration_enabled",
    value: { enabled: true },
    description: "อนุญาตให้สมัครสมาชิกใหม่",
  },
  {
    key: "free_plan_limits",
    value: { maxWallets: 2, maxTransactions: 100 },
    description: "ขีดจำกัดสำหรับแพ็กเกจ Free",
  },
];

async function seedPlans() {
  for (const plan of DEFAULT_PLANS) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      update: {
        name: plan.name,
        description: plan.description,
        price: plan.price,
        currency: plan.currency,
        billingInterval: plan.billingInterval,
        maxWallets: plan.maxWallets,
        maxTransactions: plan.maxTransactions,
        features: plan.features,
        isActive: true,
      },
      create: {
        name: plan.name,
        slug: plan.slug,
        description: plan.description,
        price: plan.price,
        currency: plan.currency,
        billingInterval: plan.billingInterval,
        maxWallets: plan.maxWallets,
        maxTransactions: plan.maxTransactions,
        features: plan.features,
        isActive: true,
      },
    });
  }
}

async function seedSystemCategories() {
  for (const category of DEFAULT_CATEGORIES) {
    const existing = await prisma.category.findFirst({
      where: {
        userId: null,
        isSystem: true,
        name: category.name,
        type: category.type,
      },
      select: { id: true },
    });

    if (existing) {
      await prisma.category.update({
        where: { id: existing.id },
        data: {
          icon: category.icon,
          color: category.color,
          isActive: true,
        },
      });
    } else {
      await prisma.category.create({
        data: {
          userId: null,
          isSystem: true,
          name: category.name,
          type: category.type,
          icon: category.icon,
          color: category.color,
          isActive: true,
        },
      });
    }
  }
}

async function seedAppSettings() {
  for (const setting of DEFAULT_APP_SETTINGS) {
    await prisma.appSetting.upsert({
      where: { key: setting.key },
      update: {
        value: setting.value,
        description: setting.description,
      },
      create: {
        key: setting.key,
        value: setting.value,
        description: setting.description,
      },
    });
  }
}

async function main() {
  console.log("Seeding database...");
  await seedPlans();
  await seedSystemCategories();
  await seedAppSettings();
  console.log(
    `Seed complete: ${DEFAULT_PLANS.length} plans, ${DEFAULT_CATEGORIES.length} system categories, ${DEFAULT_APP_SETTINGS.length} app settings.`
  );
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
