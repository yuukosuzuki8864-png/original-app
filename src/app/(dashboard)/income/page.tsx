import { Suspense } from "react";
import { IncomeSummaryCard } from "@/components/income/income-summary-card";
import { IncomeToolbar } from "@/components/income/income-toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { TransactionRowActions } from "@/components/transactions/transaction-row-actions";
import { deleteIncome } from "@/lib/actions/income";
import { formatYen, formatYearMonth, parseMonthSearchParam } from "@/lib/format";
import {
  filterIncomesForView,
  filterPropertiesByName,
  normalizePropertyNameFilter,
  propertyNamesInDisplayOrder,
  summarizeIncomeMonth,
} from "@/lib/income-view";
import { listProperties } from "@/lib/queries/properties";
import { listIncomes } from "@/lib/queries/transactions";
import {
  buildReturnToPath,
  editHrefWithReturn,
  newHrefWithReturn,
} from "@/lib/return-to";

type IncomePageProps = {
  searchParams: Promise<{ month?: string; property?: string }>;
};

export default async function IncomePage({ searchParams }: IncomePageProps) {
  const params = await searchParams;
  const selectedMonth = parseMonthSearchParam(params.month);

  const [incomes, properties] = await Promise.all([
    listIncomes(),
    listProperties(),
  ]);

  const propertyNames = propertyNamesInDisplayOrder(properties);
  const propertyFilter = normalizePropertyNameFilter(
    params.property,
    propertyNames,
  );

  const filteredProperties = filterPropertiesByName(properties, propertyFilter);
  const filteredIncomes = filterIncomesForView(
    incomes,
    selectedMonth,
    propertyFilter,
  );
  const summary = summarizeIncomeMonth(filteredIncomes, filteredProperties);
  const returnTo = buildReturnToPath("/income", {
    month: params.month,
    property: params.property,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        breadcrumb="収入"
        title="収入"
        description="家賃などの入金記録を月別に確認できます。"
        action={{
          href: newHrefWithReturn("/income/new", returnTo),
          label: "収入を追加",
        }}
      />
      <Suspense
        fallback={
          <div className="h-10 animate-pulse rounded-lg bg-[#eceeed]" />
        }
      >
        <IncomeToolbar
          monthParam={params.month}
          propertyFilter={propertyFilter}
          propertyNames={propertyNames}
        />
      </Suspense>
      <IncomeSummaryCard summary={summary} />
      <TransactionList incomes={filteredIncomes} returnTo={returnTo} />
    </div>
  );
}

function TransactionList({
  incomes,
  returnTo,
}: {
  incomes: Awaited<ReturnType<typeof listIncomes>>;
  returnTo: string;
}) {
  if (incomes.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[#dce2da] bg-white px-4 py-10 text-center text-sm text-[#7c8985]">
        表示する収入記録がありません。月や物件を変えるか、収入を追加してください。
      </p>
    );
  }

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
            {item.memo ? (
              <p className="text-xs text-[#65756a]">{item.memo}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-xl font-bold text-[#426c4c]">
              {formatYen(item.amount)}
            </p>
            <TransactionRowActions
              editHref={editHrefWithReturn(`/income/${item.id}/edit`, returnTo)}
              deleteAction={deleteIncome.bind(null, item.id, returnTo)}
              deleteConfirmMessage={`「${item.propertyName}」の収入（${item.incomeCategory.name}）を本当に削除してよろしいですか？\nこの操作は取り消せません。`}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}