import { AlertCircle, CheckCircle2, Target } from "lucide-react";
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

  const expectedSub =
    summary.expectedPropertyCount > 0
      ? `登録物件 ${summary.expectedPropertyCount}件の家賃合計`
      : `今月の記録 ${summary.receivedRecordCount}件`;

  const rentReceivedTotal = Math.max(
    0,
    summary.expectedTotal - summary.unpaidTotal,
  );
  const receivedShare =
    summary.expectedTotal > 0
      ? Math.round((rentReceivedTotal / summary.expectedTotal) * 100)
      : 0;
  const unpaidShare =
    summary.expectedTotal > 0
      ? Math.round((summary.unpaidTotal / summary.expectedTotal) * 100)
      : 0;

  return (
    <section className="overflow-hidden rounded-xl border border-[#dce2da] bg-white">
      <div className="border-b border-[#e8ebe6] bg-[#fafcf8] px-5 py-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-[#65756a]">
              <Target className="h-4 w-4 text-[#6d9d78]" aria-hidden />
              今月の入金予定
            </div>
            <p className="mt-2 text-3xl font-bold tracking-tight text-[#354a43] lg:text-[32px]">
              {formatYen(summary.expectedTotal)}
            </p>
            <p className="mt-1 text-xs text-[#7c8985]">{expectedSub}</p>
          </div>
          {summary.expectedTotal > 0 ? (
            <div className="w-full sm:max-w-xs">
              <p className="mb-1.5 text-xs text-[#7c8985]">家賃の入金状況</p>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-[#e8ede5]">
                {receivedShare > 0 ? (
                  <div
                    className="h-full bg-[#7ba888]"
                    style={{ width: `${receivedShare}%` }}
                    title={`入金済み ${receivedShare}%`}
                  />
                ) : null}
                {unpaidShare > 0 ? (
                  <div
                    className="h-full bg-[#d4bc9a]"
                    style={{ width: `${unpaidShare}%` }}
                    title={`未入金 ${unpaidShare}%`}
                  />
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#65756a]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#7ba888]" />
                  家賃・入金済み
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#d4bc9a]" />
                  家賃・未入金
                </span>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2">
        <StatusCard
          variant="received"
          label="入金済み"
          amount={summary.receivedTotal}
          sub={`収入記録 ${summary.receivedRecordCount}件`}
          icon={CheckCircle2}
        />
        <StatusCard
          variant={summary.unpaidTotal > 0 ? "unpaid" : "clear"}
          label="未入金"
          amount={summary.unpaidTotal}
          sub={`家賃未達 ${summary.unpaidPropertyCount}件`}
          icon={summary.unpaidTotal > 0 ? AlertCircle : CheckCircle2}
        />
      </div>

      <div className="border-t border-[#e4e9e1] bg-[#f6faf4] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#354a43]">
          <p className="flex items-center gap-2">
            {summary.allReceived ? (
              <CheckCircle2 className="h-4 w-4 text-[#65966a]" aria-hidden />
            ) : null}
            {statusMessage}
          </p>
          <p className="font-medium text-[#65756a]">{progressLabel}</p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#dce2da]">
          <div
            className="h-full rounded-full bg-[#7ba888] transition-all"
            style={{ width: progressWidth }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-[#7c8985]">
          物件ごとの家賃入金の進捗（入金済み物件の割合）
        </p>
      </div>
    </section>
  );
}

function StatusCard({
  variant,
  label,
  amount,
  sub,
  icon: Icon,
}: {
  variant: "received" | "unpaid" | "clear";
  label: string;
  amount: number;
  sub: string;
  icon: typeof CheckCircle2;
}) {
  const styles = {
    received: {
      container: "border-[#d6e4d2] bg-[#f1f7ee]",
      icon: "text-[#65966a]",
      amount: "text-[#354a43]",
      label: "text-[#426c4c]",
    },
    unpaid: {
      container: "border-[#e5d5c0] bg-[#faf5ee]",
      icon: "text-[#b8956a]",
      amount: "text-[#354a43]",
      label: "text-[#5c4f42]",
    },
    clear: {
      container: "border-[#d6e4d2] bg-[#f1f7ee]",
      icon: "text-[#65966a]",
      amount: "text-[#354a43]",
      label: "text-[#426c4c]",
    },
  }[variant];

  return (
    <div
      className={`rounded-xl border px-4 py-4 ${styles.container}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className={`text-sm font-semibold ${styles.label}`}>{label}</p>
        <Icon className={`h-5 w-5 shrink-0 ${styles.icon}`} strokeWidth={1.75} aria-hidden />
      </div>
      <p className={`mt-2 text-2xl font-bold tabular-nums lg:text-[26px] ${styles.amount}`}>
        {formatYen(amount)}
      </p>
      <p className="mt-1 text-xs text-[#7c8985]">{sub}</p>
    </div>
  );
}