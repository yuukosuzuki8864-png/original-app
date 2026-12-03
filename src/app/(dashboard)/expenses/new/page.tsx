import { PaymentForm } from "@/components/forms/transaction-form";
import { PageHeader } from "@/components/layout/page-header";
import { createPayment } from "@/lib/actions/payment";
import { getCurrentUserId } from "@/lib/auth/session";
import { listPaymentCategories, listPropertyNamesForUser } from "@/lib/queries/lookups";

export default async function NewExpensePage() {
  const userId = await getCurrentUserId();
  const [categories, propertyNames] = await Promise.all([
    listPaymentCategories(),
    listPropertyNamesForUser(userId),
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
        cancelHref="/expenses"
      />
    </div>
  );
}