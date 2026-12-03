import { connection } from "next/server";
import { getCurrentUserId } from "@/lib/auth/session";
import { monthRange } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { listProperties } from "@/lib/queries/properties";

export async function getDashboardData() {
  await connection();
  const userId = await getCurrentUserId();
  const now = new Date();
  const { start, end } = monthRange(now);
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

  const properties = allProperties.slice(0, 4);

  const incomeTotal = monthIncomes.reduce((s, i) => s + i.amount, 0);
  const expenseTotal = monthPayments.reduce((s, p) => s + p.amount, 0);
  const balance = incomeTotal - expenseTotal;

  const prevIncome = prevIncomes.reduce((s, i) => s + i.amount, 0);
  const prevExpense = prevPayments.reduce((s, p) => s + p.amount, 0);
  const prevBalance = prevIncome - prevExpense;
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