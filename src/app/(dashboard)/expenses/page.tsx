import { Suspense } from "react";
import { ExpenseSummaryCard } from "@/components/expenses/expense-summary-card";
import { ExpenseToolbar } from "@/components/expenses/expense-toolbar";
import { PageHeader } from "@/components/layout/page-header";
import { TransactionRowActions } from "@/components/transactions/transaction-row-actions";
import { deletePayment } from "@/lib/actions/payment";
import {
  filterPaymentsForView,
  normalizePropertyNameFilter,
  summarizeExpenseMonth,
} from "@/lib/expense-view";
import { propertyNamesInDisplayOrder } from "@/lib/income-view";
import {
  addMonthsToTargetMonth,
  formatYen,
  formatYearMonth,
  parseMonthSearchParam,
} from "@/lib/format";
import { listProperties } from "@/lib/queries/properties";
import { listPayments } from "@/lib/queries/transactions";
import {
  buildReturnToPath,
  editHrefWithReturn,
  newHrefWithReturn,
} from "@/lib/return-to";

type ExpensesPageProps = {
  searchParams: Promise<{ month?: string; property?: string }>;
};

export default async function ExpensesPage({ searchParams }: ExpensesPageProps) {
  const params = await searchParams;
  const selectedMonth = parseMonthSearchParam(params.month);

  const [payments, properties] = await Promise.all([
    listPayments(),
    listProperties(),
  ]);

  const propertyNames = propertyNamesInDisplayOrder(properties);
  const propertyFilter = normalizePropertyNameFilter(
    params.property,
    propertyNames,
  );

  const filteredPayments = filterPaymentsForView(
    payments,
    selectedMonth,
    propertyFilter,
  );
  const prevMonthPayments = filterPaymentsForView(
    payments,
    addMonthsToTargetMonth(selectedMonth, -1),
    propertyFilter,
  );
  const summary = summarizeExpenseMonth(filteredPayments, prevMonthPayments);
  const returnTo = buildReturnToPath("/expenses", {
    month: params.month,
    property: params.property,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        breadcrumb="支出"
        title="支出"
        description="修繕費・税金などの支出記録を月別に確認できます。"
        action={{
          href: newHrefWithReturn("/expenses/new", returnTo),
          label: "支出を追加",
        }}
      />
      <Suspense
        fallback={
          <div className="h-10 animate-pulse rounded-lg bg-[#eceeed]" />
        }
      >
        <ExpenseToolbar
          monthParam={params.month}
          propertyFilter={propertyFilter}
          propertyNames={propertyNames}
        />
      </Suspense>
      <ExpenseSummaryCard summary={summary} />
      <ExpenseList payments={filteredPayments} returnTo={returnTo} />
    </div>
  );
}

function ExpenseList({
  payments,
  returnTo,
}: {
  payments: Awaited<ReturnType<typeof listPayments>>;
  returnTo: string;
}) {
  if (payments.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[#dce2da] bg-white px-4 py-10 text-center text-sm text-[#7c8985]">
        表示する支出記録がありません。月や物件を変えるか、支出を追加してください。
      </p>
    );
  }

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
            {item.memo ? (
              <p className="text-xs text-[#65756a]">{item.memo}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-xl font-bold text-[#c45c5c]">
              {formatYen(item.amount)}
            </p>
            <TransactionRowActions
              editHref={editHrefWithReturn(`/expenses/${item.id}/edit`, returnTo)}
              deleteAction={deletePayment.bind(null, item.id, returnTo)}
              deleteConfirmMessage={`「${item.propertyName}」の支出（${item.paymentCategory.name}）を本当に削除してよろしいですか？\nこの操作は取り消せません。`}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}