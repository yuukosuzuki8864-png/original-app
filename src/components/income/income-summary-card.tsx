import { Check } from "lucide-react";
import type { IncomeMonthSummary } from "@/lib/income-view";
import { formatYen } from "@/lib/format";

export function IncomeSummaryCard({ summary }: { summary: IncomeMonthSummary }) {
  const progressWidth = `${summary.progressPct}%`;
  const paidPropertyCount =
    summary.expectedPropertyCount - summary.unpaidPropertyCount;
  const progressLabel =
    summary.expectedPropertyCount > 0
      ? `${paidPropertyCount} / ${summary.expectedPropertyCount}件 ${summary.progressPct}%`
      : `${summary.receivedRecordCount}件`;

  let statusMessage: string;
  if (summary.expectedPropertyCount === 0 && summary.receivedRecordCount === 0) {
    statusMessage = "この条件に該当する物件・収入記録はありません。";
  } else if (summary.allReceived) {
    statusMessage = "全件入金済みです。今月もおつかれさまでした。";
  } else if (summary.unpaidPropertyCount > 0) {
    statusMessage = `未入金の物件が ${summary.unpaidPropertyCount} 件あります。`;
  } else {
    statusMessage = "入金記録を確認してください。";
  }

  return (
    <section className="overflow-hidden rounded-xl border border-[#dce2da] bg-white">
      <div className="grid divide-y divide-[#eceeed] md:grid-cols-3 md:divide-x md:divide-y-0">
        <SummaryColumn
          label="入金済み合計"
          amount={summary.receivedTotal}
          sub={`入金済み ${summary.receivedRecordCount}件`}
        />
        <SummaryColumn
          label="入金予定合計"
          amount={summary.expectedTotal}
          sub={
            summary.expectedPropertyCount > 0
              ? `登録物件 ${summary.expectedPropertyCount}件`
              : `今月の記録 ${summary.receivedRecordCount}件`
          }
        />
        <SummaryColumn
          label="未入金合計"
          amount={summary.unpaidTotal}
          sub={`未入金 ${summary.unpaidPropertyCount}件`}
        />
      </div>
      <div className="bg-[#f1f7ee] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#354a43]">
          <p className="flex items-center gap-2">
            {summary.allReceived ? (
              <Check className="h-4 w-4 text-[#65966a]" aria-hidden />
            ) : null}
            {statusMessage}
          </p>
          <p className="font-medium text-[#65756a]">{progressLabel}</p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#dce2da]">
          <div
            className="h-full rounded-full bg-[#4a7a5b] transition-all"
            style={{ width: progressWidth }}
          />
        </div>
      </div>
    </section>
  );
}

function SummaryColumn({
  label,
  amount,
  sub,
}: {
  label: string;
  amount: number;
  sub: string;
}) {
  return (
    <div className="px-5 py-4">
      <p className="text-sm font-medium text-[#354a43]">{label}</p>
      <p className="mt-1 text-2xl font-bold text-[#354a43] lg:text-[28px]">
        {formatYen(amount)}
      </p>
      <p className="mt-1 text-xs text-[#7c8985]">{sub}</p>
    </div>
  );
}