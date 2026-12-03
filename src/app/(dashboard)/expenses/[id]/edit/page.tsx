import { notFound } from "next/navigation";
import { PaymentForm } from "@/components/forms/transaction-form";
import { PageHeader } from "@/components/layout/page-header";
import { deletePayment, updatePayment } from "@/lib/actions/payment";
import { getCurrentUserId } from "@/lib/auth/session";
import { toDateInputValue, toMonthInputValue } from "@/lib/format";
import { listPaymentCategories, listPropertyNamesForUser } from "@/lib/queries/lookups";
import { getPaymentById } from "@/lib/queries/transactions";

type Props = { params: Promise<{ id: string }> };

export default async function EditExpensePage({ params }: Props) {
  const { id } = await params;
  const paymentId = BigInt(id);
  const userId = await getCurrentUserId();

  const [payment, categories, propertyNames] = await Promise.all([
    getPaymentById(paymentId),
    listPaymentCategories(),
    listPropertyNamesForUser(userId),
  ]);

  if (!payment) {
    notFound();
  }

  const update = updatePayment.bind(null, paymentId);
  const remove = deletePayment.bind(null, paymentId);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        breadcrumb="支出 / 編集"
        title="支出を編集・削除"
        description={`${payment.propertyName} の支出記録を更新できます。`}
      />
      <PaymentForm
        action={update}
        categories={categories}
        propertyNames={propertyNames}
        cancelHref="/expenses"
        deleteFormAction={remove}
        defaultValues={{
          paymentCategoryId: payment.paymentCategoryId,
          paymentCategoryName: payment.paymentCategory.name,
          amount: payment.amount,
          propertyName: payment.propertyName,
          targetMonth: toMonthInputValue(payment.targetMonth),
          paidAt: toDateInputValue(payment.paidAt),
          payee: payment.payee,
          memo: payment.memo,
        }}
      />
    </div>
  );
}