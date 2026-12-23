/**
 * ホーム画面用の集計。ログインユーザーの今月・前月の income / payment を合算し、
 * 収支と前月比（％）を返す。物件はプレビュー用に最大 4 件。
 */
import { connection } from "next/server";
import { getCurrentUserId } from "@/lib/auth/session";
import { monthRange } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { listProperties } from "@/lib/queries/properties";

export async function getDashboardData() {
  // 日付ベースの表示のため動的レンダリングを明示（Next 16）
  //ページを開いた瞬間の日付で計算するため、connection()を呼び出す
  await connection();
  const userId = await getCurrentUserId();
  const now = new Date();
  const { start, end } = monthRange(now);
  // 前月: 1 日 0 時〜当月初日の前日 23:59:59（targetMonth 範囲用）
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

  const [user, allProperties, monthIncomes, monthPayments, prevIncomes, prevPayments] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true },
      }),
      listProperties(),
      prisma.income.findMany({
        where: {
          userId,
          targetMonth: { gte: start, lte: end },
        },
      }),
      prisma.payment.findMany({
        where: {
          userId,
          targetMonth: { gte: start, lte: end },
        },
      }),
      prisma.income.findMany({
        where: {
          userId,
          targetMonth: { gte: prevStart, lte: prevEnd },
        },
      }),
      prisma.payment.findMany({
        where: {
          userId,
          targetMonth: { gte: prevStart, lte: prevEnd },
        },
      }),
    ]);
 
  // 物件はプレビュー用に最大 4 件
  const properties = allProperties.slice(0, 4);

  // 今月: 対象月レコードの金額合計（カテゴリ別ではなく総額）
  const incomeTotal = monthIncomes.reduce((s, i) => s + i.amount, 0);
  const expenseTotal = monthPayments.reduce((s, p) => s + p.amount, 0);
  const balance = incomeTotal - expenseTotal;

  const prevIncome = prevIncomes.reduce((s, i) => s + i.amount, 0);
  const prevExpense = prevPayments.reduce((s, p) => s + p.amount, 0);
  const prevBalance = prevIncome - prevExpense;

  // 前月収支が 0 のときは除算できないため、null を返し前月データなしと表示
  const balanceDeltaPct =
    prevBalance === 0
      ? null
      : Math.round(((balance - prevBalance) / Math.abs(prevBalance)) * 1000) / 10;

  return {
    userName: user?.profile?.userName ?? "ユーザー",
    properties,
    summary: {
      incomeTotal,
      expenseTotal,
      balance,
      balanceDeltaPct,
    },
  };
}
