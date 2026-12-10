import { formatYen } from "@/lib/format";
import { comparePropertyNames } from "@/lib/property-name-order";
import type { AdvisorContext } from "@/lib/queries/advisor-context";

export function buildAdvisorContextPrompt(ctx: AdvisorContext): string {
  const { summary, properties, propertyMonthTotals } = ctx;

  const delta =
    summary.balanceDeltaPct === null
      ? "前月比: 算出不可（前月データなし）"
      : `前月比: ${summary.balanceDeltaPct >= 0 ? "+" : ""}${summary.balanceDeltaPct}%`;

  const rows = properties
    .map((p) => {
      const t = propertyMonthTotals.get(p.name);
      const income = t?.income ?? 0;
      const expense = t?.expense ?? 0;
      const balance = t?.balance ?? income - expense;
      return {
        name: p.name,
        monthlyRent: p.monthlyRent,
        income,
        expense,
        balance,
      };
    })
    .sort((a, b) => comparePropertyNames(a.name, b.name));

  const propertyLines =
    rows.length === 0
      ? ["（登録物件なし）"]
      : rows.map(
          (r) =>
            `- ${r.name}: 今月収支${formatYen(r.balance)}（収入${formatYen(r.income)} / 支出${formatYen(r.expense)}）、想定家賃${formatYen(r.monthlyRent)}/月`,
        );

  return [
    "【ユーザーの今月データ（この数値のみ根拠にすること）】",
    `全体: 収入${formatYen(summary.incomeTotal)} / 支出${formatYen(summary.expenseTotal)} / 収支${formatYen(summary.balance)}`,
    delta,
    "【物件別（今月）】",
    ...propertyLines,
  ].join("\n");
}
