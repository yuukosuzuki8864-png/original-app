/**
 * ER図（docs/assets/er-diagram.png）に定義された全テーブルへ
 * サンプルデータを投入します。実行のたびに関連データを削除して上書きします。
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { Pool } from "pg";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";
const DEMO_EMAIL = "owner@example.com";
const DEMO_PASSWORD = "demo";
const DEMO_USER_NAME = "山田太郎";

async function wipeAllErTables() {
  await prisma.payment.deleteMany();
  await prisma.income.deleteMany();
  await prisma.property.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.paymentCategory.deleteMany();
  await prisma.incomeCategory.deleteMany();
  await prisma.category.deleteMany();
  await prisma.structure.deleteMany();
}

async function main() {
  await wipeAllErTables();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const user = await prisma.user.create({
    data: {
      id: DEMO_USER_ID,
      email: DEMO_EMAIL,
      passwordHash,
      profile: {
        create: {
          userName: DEMO_USER_NAME,
        },
      },
    },
    include: { profile: true },
  });

  const displayName = user.profile!.userName;

  // --- category（物件種別）---
  const categoryApartment = await prisma.category.create({
    data: { name: "アパート" },
  });
  await prisma.category.createMany({
    data: [
      { name: "マンション" },
      { name: "貸家" },
      { name: "駐車場" },
      { name: "土地" },
      { name: "その他" },
    ],
  });
  const categoryHouse = await prisma.category.findFirstOrThrow({
    where: { name: "貸家" },
  });

  // --- structure（構造）---
  const structureWood = await prisma.structure.create({
    data: { name: "木造" },
  });
  await prisma.structure.createMany({
    data: [
      { name: "鉄骨造" },
      { name: "鉄筋コンクリート造" },
      { name: "鉄骨鉄筋コンクリート造" },
      { name: "その他" },
    ],
  });
  const structureRc = await prisma.structure.findFirstOrThrow({
    where: { name: "鉄筋コンクリート造" },
  });

  // --- property（物件）Figma: ハイツ１ 70,000 / ハイツ2 130,000 ---
  await prisma.property.createMany({
    data: [
      {
        userId: user.id,
        userName: displayName,
        categoryId: categoryApartment.id,
        structureId: structureWood.id,
        name: "ハイツ１",
        address: "東京都千代田区○○1-1",
        monthlyRent: 70000,
        roomCount: 4,
        postalCode: "100-0001",
        area: 85.5,
        buildingAge: 18,
      },
      {
        userId: user.id,
        userName: displayName,
        categoryId: categoryHouse.id,
        structureId: structureRc.id,
        name: "ハイツ2",
        address: "東京都千代田区○○1-2",
        monthlyRent: 130000,
        roomCount: 6,
        postalCode: "100-0002",
        area: 120.0,
        buildingAge: 12,
      },
    ],
  });

  // --- income_category ---
  const incomeRent = await prisma.incomeCategory.create({
    data: { name: "家賃" },
  });
  const incomeKeyMoney = await prisma.incomeCategory.create({
    data: { name: "礼金・更新料" },
  });

  // --- payment_category（ER図の列名: 収入名）---
  const paymentCategories = await Promise.all(
    (
      ["修繕費", "管理費", "保険料", "固定資産税", "ローン利息", "その他"] as const
    ).map((name) => prisma.paymentCategory.create({ data: { name } })),
  );
  const paymentRepair = paymentCategories[0]!;
  const paymentMgmt = paymentCategories[1]!;
  const paymentFixedAssetTax = paymentCategories[3]!;

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  // --- income（今月 220,000 円 = Figma 収支サマリー）---
  await prisma.income.createMany({
    data: [
      {
        userId: user.id,
        userName: displayName,
        incomeCategoryId: incomeRent.id,
        amount: 70000,
        propertyName: "ハイツ１",
        targetMonth: monthStart,
        receivedAt: new Date(now.getFullYear(), now.getMonth(), 5),
        memo: "当月分家賃",
      },
      {
        userId: user.id,
        userName: displayName,
        incomeCategoryId: incomeRent.id,
        amount: 150000,
        propertyName: "ハイツ2",
        targetMonth: monthStart,
        receivedAt: new Date(now.getFullYear(), now.getMonth(), 7),
        memo: "当月分家賃",
      },
      {
        userId: user.id,
        userName: displayName,
        incomeCategoryId: incomeKeyMoney.id,
        amount: 110000,
        propertyName: "ハイツ2",
        targetMonth: prevMonthStart,
        receivedAt: new Date(now.getFullYear(), now.getMonth() - 1, 20),
        memo: "更新料",
      },
    ],
  });

  // --- payment（今月 100,000 円 = Figma 収支サマリー）---
  await prisma.payment.createMany({
    data: [
      {
        userId: user.id,
        userName: displayName,
        paymentCategoryId: paymentRepair.id,
        amount: 30000,
        propertyName: "ハイツ１",
        targetMonth: monthStart,
        paidAt: new Date(now.getFullYear(), now.getMonth(), 10),
        payee: "修繕業者A",
        memo: "共用部塗装",
      },
      {
        userId: user.id,
        userName: displayName,
        paymentCategoryId: paymentFixedAssetTax.id,
        amount: 40000,
        propertyName: "ハイツ2",
        targetMonth: monthStart,
        paidAt: new Date(now.getFullYear(), now.getMonth(), 15),
        payee: "千代田区",
        memo: "固定資産税（按分）",
      },
      {
        userId: user.id,
        userName: displayName,
        paymentCategoryId: paymentMgmt.id,
        amount: 30000,
        propertyName: "ハイツ１",
        targetMonth: monthStart,
        paidAt: new Date(now.getFullYear(), now.getMonth(), 25),
        payee: "管理会社B",
        memo: "管理委託料",
      },
    ],
  });

  // 今月収支は seed 投入時点の「対象月=当月」で 220,000 - 100,000 = 120,000

  const summary = await prisma.$transaction(async (tx) => {
    const incomes = await tx.income.findMany({
      where: { targetMonth: monthStart, userId: user.id },
    });
    const payments = await tx.payment.findMany({
      where: { targetMonth: monthStart, userId: user.id },
    });
    const incomeSum = incomes.reduce((s, r) => s + r.amount, 0);
    const paymentSum = payments.reduce((s, r) => s + r.amount, 0);
    return { incomeSum, paymentSum, balance: incomeSum - paymentSum };
  });

  console.log("ER図準拠のデータ投入が完了しました");
  console.log(`  user: ${DEMO_EMAIL} / ${displayName}`);
  console.log(
    `  今月収支: 収入 ${summary.incomeSum} / 支出 ${summary.paymentSum} / 差額 ${summary.balance}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());