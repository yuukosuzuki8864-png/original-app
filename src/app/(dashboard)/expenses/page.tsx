import Link from "next/link";
import { Pencil } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { formatYen, formatYearMonth } from "@/lib/format";
import { listPayments } from "@/lib/queries/transactions";

export default async function ExpensesPage() {
  const payments = await listPayments();
  const total = payments.reduce((s, p) => s + p.amount, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        breadcrumb="支出"
        title="支出"
        description="修繕費・税金などの支出を物件別に管理します。"
        action={{ href: "/expenses/new", label: "支出を追加" }}
      />
      <div className="rounded-xl border border-[#dce2da] bg-white p-4">
        <p className="text-sm text-[#7c8985]">登録件数</p>
        <p className="text-2xl font-bold">{payments.length}件（合計 {formatYen(total)}）</p>
      </div>
      <ExpenseList payments={payments} />
    </div>
  );
}

function ExpenseList({
  payments,
}: {
  payments: Awaited<ReturnType<typeof listPayments>>;
}) {
  return (
    <ul className="space-y-3">
      {payments.map((item) => (
        <li
          key={String(item.id)}
          className="flex flex-col gap-2 rounded-xl border border-[#dce2da] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-semibold">{item.propertyName}</p>
            <p className="text-sm text-[#7c8985]">
              {item.paymentCategory.name} · {formatYearMonth(item.targetMonth)}
            </p>
            {item.payee ? (
              <p className="text-xs text-[#65756a]">支払先: {item.payee}</p>
            ) : null}
          </div>
          <div className="flex items-center gap-4">
            <p className="text-xl font-bold text-[#c45c5c]">{formatYen(item.amount)}</p>
            <Link
              href={`/expenses/${item.id}/edit`}
              className="inline-flex items-center gap-1 text-sm text-[#426c4c] hover:underline"
            >
              <Pencil className="h-4 w-4" />
              編集
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}