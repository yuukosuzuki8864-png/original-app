/**
 * デモユーザー（owner@example.com）の物件・収入・支出だけを作り直す。
 * Cron / seed 双方から呼ぶ。
 */
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { addMonthsToTargetMonth, currentTargetMonth, monthRange } from "@/lib/format";

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_EMAIL = "owner@example.com";

/** ローカル暦の年月の「N日」を Postgres DATE 用の UTC 日付として作る */
function utcDateInLocalCalendarMonth(base: Date, day: number): Date {
  const y = base.getFullYear();
  const m = base.getMonth();
  return new Date(Date.UTC(y, m, day));
}

function localMonthBaseFromTargetMonth(targetMonth: Date): Date {
  return new Date(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth(), 1);
}

const MONTHS_BACK = 6;

export type ResetDemoUserDataResult = {
  incomeSumCurrentMonth: number;
  paymentSumCurrentMonth: number;
  balanceCurrentMonth: number;
};

export async function resetDemoUserData(
  prisma: PrismaClient,
  baseDate = new Date(),
): Promise<ResetDemoUserDataResult> {
  const user = await prisma.user.findUnique({
    where: { email: DEMO_EMAIL },
    select: { id: true },
  });
  if (!user) {
    throw new Error(`デモユーザー ${DEMO_EMAIL} が見つかりません。先に db:seed を実行してください。`);
  }

  await prisma.payment.deleteMany({ where: { userId: user.id } });
  await prisma.income.deleteMany({ where: { userId: user.id } });
  await prisma.property.deleteMany({ where: { userId: user.id } });

  const categoryApartment = await prisma.category.findFirstOrThrow({
    where: { name: "アパート" },
  });
  const categoryHouse = await prisma.category.findFirstOrThrow({
    where: { name: "貸家" },
  });
  const structureRc = await prisma.structure.findFirstOrThrow({
    where: { name: "鉄筋コンクリート造" },
  });
  const structureWood = await prisma.structure.findFirstOrThrow({
    where: { name: "木造" },
  });

  const propertyHeights1 = await prisma.property.create({
    data: {
      userId: user.id,
      categoryId: categoryApartment.id,
      structureId: structureRc.id,
      name: "ハイツ１",
      address: "東京都千代田区○○1-1",
      monthlyRent: 70000,
      roomCount: 4,
      postalCode: "100-0001",
      area: 85.5,
      buildingAge: 18,
    },
  });
  const propertyHomeA = await prisma.property.create({
    data: {
      userId: user.id,
      categoryId: categoryHouse.id,
      structureId: structureWood.id,
      name: "ホームA",
      address: "東京都千代田区○○1-2",
      monthlyRent: 130000,
      roomCount: 6,
      postalCode: "100-0002",
      area: 120.0,
      buildingAge: 12,
    },
  });

  const incomeRent = await prisma.incomeCategory.findFirstOrThrow({
    where: { name: "家賃" },
  });
  const incomeKeyMoney = await prisma.incomeCategory.findFirstOrThrow({
    where: { name: "礼金・更新料" },
  });

  const paymentRepair = await prisma.paymentCategory.findFirstOrThrow({
    where: { name: "修繕費" },
  });
  const paymentMgmt = await prisma.paymentCategory.findFirstOrThrow({
    where: { name: "管理費" },
  });
  const paymentFixedAssetTax = await prisma.paymentCategory.findFirstOrThrow({
    where: { name: "固定資産税" },
  });

  const currentMonth = currentTargetMonth(baseDate);
  const incomeRows: Prisma.IncomeCreateManyInput[] = [];
  const paymentRows: Prisma.PaymentCreateManyInput[] = [];

  for (let offset = -MONTHS_BACK; offset <= 0; offset++) {
    const targetMonth = addMonthsToTargetMonth(currentMonth, offset);
    const localMonth = localMonthBaseFromTargetMonth(targetMonth);

    incomeRows.push(
      {
        userId: user.id,
        incomeCategoryId: incomeRent.id,
        amount: 70000,
        propertyId: propertyHeights1.id,
        targetMonth,
        receivedAt: utcDateInLocalCalendarMonth(localMonth, 5),
        memo: "当月分家賃",
      },
      {
        userId: user.id,
        incomeCategoryId: incomeRent.id,
        amount: 150000,
        propertyId: propertyHomeA.id,
        targetMonth,
        receivedAt: utcDateInLocalCalendarMonth(localMonth, 7),
        memo: "当月分家賃",
      },
    );

    if (offset === -1) {
      incomeRows.push({
        userId: user.id,
        incomeCategoryId: incomeKeyMoney.id,
        amount: 110000,
        propertyId: propertyHomeA.id,
        targetMonth,
        receivedAt: utcDateInLocalCalendarMonth(localMonth, 20),
        memo: "更新料",
      });
    }

    paymentRows.push(
      {
        userId: user.id,
        paymentCategoryId: paymentRepair.id,
        amount: 30000,
        propertyId: propertyHeights1.id,
        targetMonth,
        paidAt: utcDateInLocalCalendarMonth(localMonth, 10),
        payee: "修繕業者A",
        memo: offset === 0 ? "共用部塗装" : "修繕",
      },
      {
        userId: user.id,
        paymentCategoryId: paymentFixedAssetTax.id,
        amount: 40000,
        propertyId: propertyHomeA.id,
        targetMonth,
        paidAt: utcDateInLocalCalendarMonth(localMonth, 15),
        payee: "千代田区",
        memo: offset === 0 ? "固定資産税（共有分）" : "固定資産税",
      },
      {
        userId: user.id,
        paymentCategoryId: paymentMgmt.id,
        amount: 30000,
        propertyId: propertyHeights1.id,
        targetMonth,
        paidAt: utcDateInLocalCalendarMonth(localMonth, 25),
        payee: "管理会社B",
        memo: offset === 0 ? "管理委託料" : "管理費",
      },
    );
  }

  await prisma.income.createMany({ data: incomeRows });
  await prisma.payment.createMany({ data: paymentRows });

  const { start: monthRangeStart, end: monthRangeEnd } = monthRange(baseDate);
  const incomes = await prisma.income.findMany({
    where: {
      userId: user.id,
      targetMonth: { gte: monthRangeStart, lte: monthRangeEnd },
    },
  });
  const payments = await prisma.payment.findMany({
    where: {
      userId: user.id,
      targetMonth: { gte: monthRangeStart, lte: monthRangeEnd },
    },
  });
  const incomeSumCurrentMonth = incomes.reduce((s, r) => s + r.amount, 0);
  const paymentSumCurrentMonth = payments.reduce((s, r) => s + r.amount, 0);

  return {
    incomeSumCurrentMonth,
    paymentSumCurrentMonth,
    balanceCurrentMonth: incomeSumCurrentMonth - paymentSumCurrentMonth,
  };
}