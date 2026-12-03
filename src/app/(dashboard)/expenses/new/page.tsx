import { PaymentForm } from "@/components/forms/transaction-form";
import { PageHeader } from "@/components/layout/page-header";
import { createPayment } from "@/lib/actions/payment";
import { getCurrentUserId } from "@/lib/auth/session";
import {
  listLastMonthPaymentAmountsForUser,
  listPaymentCategories,
  listPropertyNamesForUser,
} from "@/lib/queries/lookups";
import { safeReturnTo } from "@/lib/return-to";

type Props = { searchParams: Promise<{ returnTo?: string }> };

export default async function NewExpensePage({ searchParams }: Props) {
  const query = await searchParams;
  const returnTo = safeReturnTo(query.returnTo, "/expenses");
  const userId = await getCurrentUserId();
  const [categories, propertyNames, lastMonthPayments] = await Promise.all([
    listPaymentCategories(),
    listPropertyNamesForUser(userId),
    listLastMonthPaymentAmountsForUser(userId),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        breadcrumb="支出 / 追加"
        title="支出を追加"
        description="修繕費や税金などの支出を記録します。"
      />
      <PaymentForm
        action={createPayment}
        categories={categories}
        propertyNames={propertyNames}
        lastMonthPayments={lastMonthPayments}
        cancelHref={returnTo}
        returnTo={returnTo}
      />
    </div>
  );
}