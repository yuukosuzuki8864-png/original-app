/**
 * 支出一覧画面の表示ロジック。収入と同様に月・物件で絞り込み、
 * カテゴリ別内訳と先月比を算出する。
 */
import { ALL_PROPERTIES_LABEL } from "@/lib/income-view";
import { targetMonthKey } from "@/lib/format";
import { sortRecordsByProperty } from "@/lib/property-name-order";
import type { listPayments } from "@/lib/queries/transactions";

export { ALL_PROPERTIES_LABEL, normalizePropertyNameFilter } from "@/lib/income-view";

type Payment = Awaited<ReturnType<typeof listPayments>>[number];

export function filterPaymentsForView(
  payments: Payment[],
  selectedMonth: Date,
  propertyFilter: string,
): Payment[] {
  const monthKey = targetMonthKey(selectedMonth);

  const filtered = payments.filter((payment) => {
    if (targetMonthKey(payment.targetMonth) !== monthKey) return false;
    if (propertyFilter !== ALL_PROPERTIES_LABEL && payment.property.name !== propertyFilter) {
      return false;
    }
    return true;
  });
  return sortRecordsByProperty(filtered);
}

export type ExpenseCategoryBreakdown = {
  categoryId: bigint;
  categoryName: string;
  amount: number;
  sharePct: number;
};

export type ExpenseMonthSummary = {
  total: number;
  recordCount: number;
  prevMonthTotal: number;
  /** 選択月の合計 − 先月の合計 */
  diffFromPrevMonth: number;
  /** 先月合計が 0 のときは null */
  diffFromPrevMonthPct: number | null;
  categories: ExpenseCategoryBreakdown[];
};

/** 選択月の合計・カテゴリ比率。先月合計が 0 のとき増減率は null（ホーム集計と同様） */
export function summarizeExpenseMonth(
  filteredPayments: Payment[],
  prevMonthPayments: Payment[] = [],
): ExpenseMonthSummary {
  const total = filteredPayments.reduce((s, p) => s + p.amount, 0);
  const prevMonthTotal = prevMonthPayments.reduce((s, p) => s + p.amount, 0);
  const diffFromPrevMonth = total - prevMonthTotal;
  const diffFromPrevMonthPct =
    prevMonthTotal === 0
      ? null
      : Math.round((diffFromPrevMonth / Math.abs(prevMonthTotal)) * 1000) / 10;
  const byCategory = new Map<string, { id: bigint; name: string; amount: number }>();

  for (const payment of filteredPayments) {
    const key = String(payment.paymentCategoryId);
    const existing = byCategory.get(key);
    if (existing) {
      existing.amount += payment.amount;
    } else {
      byCategory.set(key, {
        id: payment.paymentCategoryId,
        name: payment.paymentCategory.name,
        amount: payment.amount,
      });
    }
  }

  const categories = [...byCategory.values()]
    .sort((a, b) => b.amount - a.amount)
    .map((row) => ({
      categoryId: row.id,
      categoryName: row.name,
      amount: row.amount,
      sharePct: total > 0 ? Math.round((row.amount / total) * 1000) / 10 : 0,
    }));

  return {
    total,
    recordCount: filteredPayments.length,
    prevMonthTotal,
    diffFromPrevMonth,
    diffFromPrevMonthPct,
    categories,
  };
}
