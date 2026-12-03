import type { ExpenseMonthSummary } from "@/lib/expense-view";
import { formatYen } from "@/lib/format";

const BAR_COLORS = ["#4a7a5b", "#7ba888", "#9bc4a6", "#b5d4bc", "#cde5d2"];

function formatSignedYen(amount: number): string {
  if (amount === 0) return formatYen(0);
  const sign = amount > 0 ? "+" : "−";
  return `${sign}${formatYen(Math.abs(amount))}`;
}

function formatSharePct(sharePct: number): string {
  return Number.isInteger(sharePct)
    ? `${sharePct}%`
    : `${sharePct.toFixed(1)}%`;
}

export function ExpenseSummaryCard({
  summary,
}: {
  summary: ExpenseMonthSummary;
}) {
  const diffTone =
    summary.diffFromPrevMonth > 0
      ? "text-[#c45c5c]"
      : summary.diffFromPrevMonth < 0
        ? "text-[#65966a]"
        : "text-[#7c8985]";

  const pctLabel =
    summary.diffFromPrevMonthPct === null
      ? "—"
      : `${summary.diffFromPrevMonthPct >= 0 ? "+" : ""}${summary.diffFromPrevMonthPct}%`;

  return (
    <section className="overflow-hidden rounded-xl border border-[#dce2da] bg-white">
      <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#354a43]">支出合計</p>
          <p className="mt-1 text-2xl font-bold text-[#354a43] lg:text-[28px]">
            {formatYen(summary.total)}
          </p>
          <p className="mt-1 text-xs text-[#7c8985]">
            今月の記録 {summary.recordCount}件
          </p>
        </div>
        <div className="text-right text-sm tabular-nums sm:min-w-[11rem]">
          <p className="text-xs text-[#7c8985]">先月との比較</p>
          <p className="mt-1 font-medium text-[#354a43]">
            先月 {formatYen(summary.prevMonthTotal)}
          </p>
          <p className={`mt-0.5 font-semibold ${diffTone}`}>
            {formatSignedYen(summary.diffFromPrevMonth)}（前月比 {pctLabel}）
          </p>
        </div>
      </div>
      <div className="bg-[#f1f7ee] px-4 py-4">
        <p className="text-sm font-medium text-[#354a43]">カテゴリ内訳</p>
        {summary.categories.length === 0 ? (
          <p className="mt-3 text-sm text-[#7c8985]">
            この条件に該当する支出記録はありません。
          </p>
        ) : (
          <ul className="mt-3 space-y-4">
            {summary.categories.map((row, index) => {
              const color = BAR_COLORS[index % BAR_COLORS.length];
              return (
                <li key={String(row.categoryId)}>
                  <div className="flex items-center justify-between gap-3 text-sm text-[#354a43]">
                    <p className="flex min-w-0 items-center gap-2 font-medium">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: color }}
                        aria-hidden
                      />
                      <span className="truncate">{row.categoryName}</span>
                    </p>
                    <p className="shrink-0 tabular-nums text-[#65756a]">
                      <span className="text-[#354a43]">
                        {row.amount.toLocaleString("ja-JP")} 円
                      </span>
                      <span className="ml-2 text-xs text-[#7c8985]">
                        {formatSharePct(row.sharePct)}
                      </span>
                    </p>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#dce2da]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${row.sharePct}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}