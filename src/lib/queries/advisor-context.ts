import { connection } from "next/server";
import { getCurrentUserId } from "@/lib/auth/session";
import { monthRange } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { listProperties } from "@/lib/queries/properties";

export type AdvisorContext = Awaited<ReturnType<typeof getAdvisorContext>>;

export async function getAdvisorContext() {
  await connection();
  const userId = await getCurrentUserId();
  const now = new Date();
  const { start, end } = monthRange(now);
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

  const [properties, monthIncomes, monthPayments, prevIncomes, prevPayments] = await Promise.all([
    listProperties(),
    prisma.income.findMany({
      where: { userId, targetMonth: { gte: start, lte: end } },
      include: { property: true },
    }),
    prisma.payment.findMany({
      where: { userId, targetMonth: { gte: start, lte: end } },
      include: { property: true },
    }),
    prisma.income.findMany({
      where: { userId, targetMonth: { gte: prevStart, lte: prevEnd } },
      include: { property: true },
    }),
    prisma.payment.findMany({
      where: { userId, targetMonth: { gte: prevStart, lte: prevEnd } },
      include: { property: true },
    }),
  ]);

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

  const propertyMonthTotals = new Map<
    string,
    { income: number; expense: number; balance: number }
  >();

  for (const p of properties) {
    propertyMonthTotals.set(p.name, { income: 0, expense: 0, balance: 0 });
  }

  for (const i of monthIncomes) {
    const name = i.property.name;
    const row = propertyMonthTotals.get(name) ?? {
      income: 0,
      expense: 0,
      balance: 0,
    };
    row.income += i.amount;
    propertyMonthTotals.set(name, row);
  }

  for (const p of monthPayments) {
    const name = p.property.name;
    const row = propertyMonthTotals.get(name) ?? {
      income: 0,
      expense: 0,
      balance: 0,
    };
    row.expense += p.amount;
    propertyMonthTotals.set(name, row);
  }

  for (const [name, row] of propertyMonthTotals) {
    row.balance = row.income - row.expense;
    propertyMonthTotals.set(name, row);
  }

  return {
    properties,
    summary: {
      incomeTotal,
      expenseTotal,
      balance,
      balanceDeltaPct,
    },
    propertyMonthTotals,
  };
}
