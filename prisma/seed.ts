/**
 * ER図（docs/assets/er-diagram.png）に定義された全テーブルへ
 * サンプルデータを投入します。実行のたびに関連データを削除して上書きします。
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { Pool } from "pg";
import { PrismaClient } from "../generated/prisma/client";
import {
  DEMO_EMAIL,
  DEMO_USER_ID,
  resetDemoUserData,
} from "../src/lib/demo/reset-demo-data";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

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

  await prisma.user.create({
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
  });

  // --- category（物件種別）---
  await prisma.category.create({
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
  // --- structure（構造）---
  await prisma.structure.create({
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
  // --- income_category ---
  await prisma.incomeCategory.create({
    data: { name: "家賃" },
  });
  await prisma.incomeCategory.create({
    data: { name: "礼金・更新料" },
  });

  // --- payment_category ---
  await Promise.all(
    (["修繕費", "管理費", "保険料", "固定資産税", "ローン利息", "その他"] as const).map((name) =>
      prisma.paymentCategory.create({ data: { name } }),
    ),
  );

  const now = new Date();
  const summary = await resetDemoUserData(prisma, now);

  console.log("ER図準拠のデータ投入が完了しました");
  console.log(`  user: ${DEMO_EMAIL} / ${DEMO_USER_NAME}`);
  console.log(
    `  今月収支: 収入 ${summary.incomeSumCurrentMonth} / 支出 ${summary.paymentSumCurrentMonth} / 差額 ${summary.balanceCurrentMonth}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
