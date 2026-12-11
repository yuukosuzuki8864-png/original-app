/**
 * AI アドバイザー用の集計コンテキスト。
 * ログインユーザーの「今月・前月」（いずれも income / payment の targetMonth 基準）を
 * 合算し、全体サマリーと物件名ごとの今月収支を返す。プロンプト組み立ては
 * advisor-context-prompt / advisor-llm・advisor-answers 側。ダッシュボード集計と同型。
 */
import { connection } from "next/server";
import { getCurrentUserId } from "@/lib/auth/session";
import { monthRange } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { listProperties } from "@/lib/queries/properties";

/** API・ルール／LLM 両方で同じ形の ctx を渡すための型エイリアス */
export type AdvisorContext = Awaited<ReturnType<typeof getAdvisorContext>>;

export async function getAdvisorContext() {
  // 「今月」境界が日付に依存するため動的レンダリングを明示
  await connection();
  const userId = await getCurrentUserId();
  const now = new Date();
  const { start, end } = monthRange(now);
  // 前月: 月初〜当月初日の前日 23:59:59（targetMonth の範囲。dashboard と同じ）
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
  // 前月収支が 0 のときは除算できない（ホームと同様 UI・文言側で「—」扱い）
  const balanceDeltaPct =
    prevBalance === 0
      ? null
      : Math.round(((balance - prevBalance) / Math.abs(prevBalance)) * 1000) / 10;

  /** キーは物件名（プロンプト上のラベル）。登録物件は先に 0 で初期化し今月取引のない物件も比較に含める */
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
