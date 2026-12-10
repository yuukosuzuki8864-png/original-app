import { notFound } from "next/navigation";
import { PaymentForm } from "@/components/forms/transaction-form";
import { PageHeader } from "@/components/layout/page-header";
import { deletePayment, updatePayment } from "@/lib/actions/payment";
import { getCurrentUserId } from "@/lib/auth/session";
import { toDateInputValue, toMonthInputValue } from "@/lib/format";
import { listPaymentCategories, listPropertyOptionsForUser } from "@/lib/queries/lookups";
import { getPaymentById } from "@/lib/queries/transactions";
import { safeReturnTo } from "@/lib/return-to";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string }>;
};

export default async function EditExpensePage({ params, searchParams }: Props) {
  const { id } = await params;
  const query = await searchParams;
  const returnTo = safeReturnTo(query.returnTo, "/expenses");
  const paymentId = BigInt(id);
  const userId = await getCurrentUserId();

  const [payment, categories, properties] = await Promise.all([
    getPaymentById(paymentId),
    listPaymentCategories(),
    listPropertyOptionsForUser(userId),
  ]);

  if (!payment) {
    notFound();
  }

  const update = updatePayment.bind(null, paymentId);
  const remove = deletePayment.bind(null, paymentId, returnTo);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        breadcrumb="支出 / 編集"
        title="支出を編集・削除"
        description={`${payment.property.name} の支出記録を更新できます。`}
      />
      <PaymentForm
        action={update}
        categories={categories}
        properties={properties}
        cancelHref={returnTo}
        returnTo={returnTo}
        deleteFormAction={remove}
        defaultValues={{
          paymentCategoryId: payment.paymentCategoryId,
          paymentCategoryName: payment.paymentCategory.name,
          amount: payment.amount,
          propertyId: payment.propertyId,
          targetMonth: toMonthInputValue(payment.targetMonth),
          paidAt: toDateInputValue(payment.paidAt),
          payee: payment.payee,
          memo: payment.memo,
        }}
      />
    </div>
  );
}
