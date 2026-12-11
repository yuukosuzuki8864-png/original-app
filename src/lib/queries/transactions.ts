/**
 * 収入・支出の読み取り専用クエリ（Prisma）。
 * 画面一覧は list*、編集フォームの初期値は get*ById。いずれも userId で行を限定する。
 * list* のみ connection() を呼ぶ（一覧は月次で内容が変わるため動的レンダリングを明示）。
 */
import { connection } from "next/server";
import { getCurrentUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

/** 収入一覧。更新日優先で「直近触った記録」が上に来る */
export async function listIncomes() {
  await connection();
  const userId = await getCurrentUserId();
  return prisma.income.findMany({
    where: { userId },
    include: { incomeCategory: true, property: true },
    orderBy: [{ updatedAt: "desc" }, { targetMonth: "desc" }, { receivedAt: "desc" }],
  });
}

/** 存在しない id・他人の id は null（編集画面で notFound 扱い） */
export async function getIncomeById(id: bigint) {
  const userId = await getCurrentUserId();
  return prisma.income.findFirst({
    where: { id, userId },
    include: { incomeCategory: true, property: true },
  });
}

/** 支出一覧。会計月 → 出金日の降順（収入一覧とは並びの意図が異なる） */
export async function listPayments() {
  await connection();
  const userId = await getCurrentUserId();
  return prisma.payment.findMany({
    where: { userId },
    include: { paymentCategory: true, property: true },
    orderBy: [{ targetMonth: "desc" }, { paidAt: "desc" }],
  });
}

/** 存在しない id・他人の id は null */
export async function getPaymentById(id: bigint) {
  const userId = await getCurrentUserId();
  return prisma.payment.findFirst({
    where: { id, userId },
    include: { paymentCategory: true, property: true },
  });
}
