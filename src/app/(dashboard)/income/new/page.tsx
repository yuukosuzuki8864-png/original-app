import { IncomeForm } from "@/components/forms/transaction-form";
import { PageHeader } from "@/components/layout/page-header";
import { createIncome } from "@/lib/actions/income";
import { getCurrentUserId } from "@/lib/auth/session";
import {
  listIncomeCategories,
  listPropertyMonthlyRentsForUser,
  listPropertyNamesForUser,
} from "@/lib/queries/lookups";
import { safeReturnTo } from "@/lib/return-to";

type Props = { searchParams: Promise<{ returnTo?: string }> };

export default async function NewIncomePage({ searchParams }: Props) {
  const query = await searchParams;
  const returnTo = safeReturnTo(query.returnTo, "/income");
  const userId = await getCurrentUserId();
  const [categories, propertyNames, propertyRents] = await Promise.all([
    listIncomeCategories(),
    listPropertyNamesForUser(userId),
    listPropertyMonthlyRentsForUser(userId),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        breadcrumb="収入 / 追加"
        title="収入追加"
        description="家賃などの入金を記録します。"
      />
      <IncomeForm
        action={createIncome}
        categories={categories}
        propertyNames={propertyNames}
        propertyRents={propertyRents}
        cancelHref={returnTo}
        returnTo={returnTo}
      />
    </div>
  );
}