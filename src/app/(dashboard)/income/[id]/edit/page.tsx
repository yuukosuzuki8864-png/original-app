import { notFound } from "next/navigation";
import { IncomeForm } from "@/components/forms/transaction-form";
import { PageHeader } from "@/components/layout/page-header";
import { deleteIncome, updateIncome } from "@/lib/actions/income";
import { getCurrentUserId } from "@/lib/auth/session";
import { toDateInputValue, toMonthInputValue } from "@/lib/format";
import {
  listIncomeCategories,
  listPropertyMonthlyRentsForUser,
  listPropertyNamesForUser,
} from "@/lib/queries/lookups";
import { getIncomeById } from "@/lib/queries/transactions";

type Props = { params: Promise<{ id: string }> };

export default async function EditIncomePage({ params }: Props) {
  const { id } = await params;
  const incomeId = BigInt(id);
  const userId = await getCurrentUserId();

  const [income, categories, propertyNames, propertyRents] = await Promise.all([
    getIncomeById(incomeId),
    listIncomeCategories(),
    listPropertyNamesForUser(userId),
    listPropertyMonthlyRentsForUser(userId),
  ]);

  if (!income) {
    notFound();
  }

  const update = updateIncome.bind(null, incomeId);
  const remove = deleteIncome.bind(null, incomeId);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        breadcrumb="収入 / 編集"
        title="収入を編集・削除"
        description={`${income.propertyName} の収入記録を更新できます。`}
      />
      <IncomeForm
        action={update}
        categories={categories}
        propertyNames={propertyNames}
        propertyRents={propertyRents}
        cancelHref="/income"
        deleteFormAction={remove}
        defaultValues={{
          incomeCategoryId: income.incomeCategoryId,
          incomeCategoryName: income.incomeCategory.name,
          amount: income.amount,
          propertyName: income.propertyName,
          targetMonth: toMonthInputValue(income.targetMonth),
          receivedAt: toDateInputValue(income.receivedAt),
          memo: income.memo,
        }}
      />
    </div>
  );
}