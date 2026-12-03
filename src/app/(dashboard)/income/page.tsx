import { PageHeader } from "@/components/layout/page-header";
import { TransactionRowActions } from "@/components/transactions/transaction-row-actions";
import { deleteIncome } from "@/lib/actions/income";
import { formatYen, formatYearMonth } from "@/lib/format";
import { listIncomes } from "@/lib/queries/transactions";

export default async function IncomePage() {
  const incomes = await listIncomes();
  const total = incomes.reduce((s, i) => s + i.amount, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        breadcrumb="収入"
        title="収入"
        description="家賃などの入金記録を月別に確認できます。"
        action={{ href: "/income/new", label: "収入を追加" }}
      />
      <div className="rounded-xl border border-[#dce2da] bg-white p-4">
        <p className="text-sm text-[#7c8985]">登録件数</p>
        <p className="text-2xl font-bold">{incomes.length}件（合計 {formatYen(total)}）</p>
      </div>
      <TransactionList incomes={incomes} />
    </div>
  );
}

function TransactionList({
  incomes,
}: {
  incomes: Awaited<ReturnType<typeof listIncomes>>;
}) {
  return (
    <ul className="space-y-3">
      {incomes.map((item) => (
        <li
          key={String(item.id)}
          className="flex flex-col gap-2 rounded-xl border border-[#dce2da] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-semibold">{item.propertyName}</p>
            <p className="text-sm text-[#7c8985]">
              {item.incomeCategory.name} · {formatYearMonth(item.targetMonth)}
            </p>
            {item.memo ? <p className="text-xs text-[#65756a]">{item.memo}</p> : null}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-xl font-bold text-[#426c4c]">{formatYen(item.amount)}</p>
            <TransactionRowActions
              editHref={`/income/${item.id}/edit`}
              deleteAction={deleteIncome.bind(null, item.id)}
              deleteConfirmMessage={`「${item.propertyName}」の収入（${item.incomeCategory.name}）を本当に削除してよろしいですか？\nこの操作は取り消せません。`}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}