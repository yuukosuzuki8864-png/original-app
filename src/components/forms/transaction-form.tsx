"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/income";
import { DeleteRecordForm } from "@/components/forms/delete-record-form";
import { FormActions } from "@/components/forms/form-actions";
import { FormattedAmountInput } from "@/components/forms/formatted-amount-input";
import { FormField } from "@/components/forms/form-field";
import { PropertyNameSelect } from "@/components/forms/property-name-select";

type Category = { id: bigint; name: string };

type IncomeDefaults = {
  incomeCategoryId: bigint;
  incomeCategoryName?: string;
  amount: number;
  propertyName: string;
  targetMonth: string;
  receivedAt: string;
  memo: string | null;
};

type PaymentDefaults = {
  paymentCategoryId: bigint;
  paymentCategoryName?: string;
  amount: number;
  propertyName: string;
  targetMonth: string;
  paidAt: string;
  payee: string | null;
  memo: string | null;
};

function mergePaymentCategories(
  categories: Category[],
  defaultValues?: Partial<PaymentDefaults>,
): Category[] {
  if (!defaultValues?.paymentCategoryId) {
    return categories;
  }
  const exists = categories.some((c) => c.id === defaultValues.paymentCategoryId);
  if (exists) {
    return categories;
  }
  return [
    {
      id: defaultValues.paymentCategoryId,
      name: defaultValues.paymentCategoryName ?? "（旧カテゴリー）",
    },
    ...categories,
  ];
}

function mergeIncomeCategories(
  categories: Category[],
  defaultValues?: Partial<IncomeDefaults>,
): Category[] {
  if (!defaultValues?.incomeCategoryId) {
    return categories;
  }
  const exists = categories.some((c) => c.id === defaultValues.incomeCategoryId);
  if (exists) {
    return categories;
  }
  return [
    {
      id: defaultValues.incomeCategoryId,
      name: defaultValues.incomeCategoryName ?? "（旧カテゴリー）",
    },
    ...categories,
  ];
}

export function IncomeForm({
  action,
  categories,
  propertyNames,
  cancelHref,
  defaultValues,
  deleteFormAction,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  categories: Category[];
  propertyNames: string[];
  cancelHref: string;
  defaultValues?: Partial<IncomeDefaults>;
  deleteFormAction?: () => Promise<void>;
}) {
  const [state, formAction] = useActionState(action, {});
  const canSubmit =
    propertyNames.length > 0 || Boolean(defaultValues?.propertyName);
  const categoryOptions = mergeIncomeCategories(categories, defaultValues);

  return (
    <div className="rounded-xl border border-[#dce2da] bg-white p-5">
      <form action={formAction} className="space-y-4">
        {state.error ? (
          <p className="rounded-lg bg-[#fff0f0] px-3 py-2 text-sm text-[#c45c5c]">
            {state.error}
          </p>
        ) : null}
        <PropertyNameSelect
          propertyNames={propertyNames}
          defaultValue={defaultValues?.propertyName}
          listId="property-names-income"
        />
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="収入カテゴリー" name="incomeCategoryId" required>
            <select
              name="incomeCategoryId"
              required
              defaultValue={defaultValues?.incomeCategoryId?.toString()}
              className="w-full rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm"
            >
              {categoryOptions.map((c) => (
                <option key={String(c.id)} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="金額（円）" name="amount" required>
            <FormattedAmountInput defaultValue={defaultValues?.amount} />
          </FormField>
          <FormField label="対象月" name="targetMonth" required>
            <input
              name="targetMonth"
              type="month"
              required
              defaultValue={defaultValues?.targetMonth}
              className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
            />
          </FormField>
          <FormField label="入金日" name="receivedAt" required>
            <input
              name="receivedAt"
              type="date"
              required
              defaultValue={defaultValues?.receivedAt}
              className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
            />
          </FormField>
        </div>
        <FormField label="メモ" name="memo">
          <textarea
            name="memo"
            rows={3}
            defaultValue={defaultValues?.memo ?? undefined}
            className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
          />
        </FormField>
        {canSubmit ? (
          <FormActions
            cancelHref={cancelHref}
            submitLabel={defaultValues ? "保存" : "登録"}
          />
        ) : null}
      </form>
      {deleteFormAction ? <DeleteRecordForm action={deleteFormAction} /> : null}
    </div>
  );
}

export function PaymentForm({
  action,
  categories,
  propertyNames,
  cancelHref,
  defaultValues,
  deleteFormAction,
}: {
  action: (
    prev: import("@/lib/actions/payment").ActionState,
    formData: FormData,
  ) => Promise<import("@/lib/actions/payment").ActionState>;
  categories: Category[];
  propertyNames: string[];
  cancelHref: string;
  defaultValues?: Partial<PaymentDefaults>;
  deleteFormAction?: () => Promise<void>;
}) {
  const [state, formAction] = useActionState(action, {});
  const canSubmit =
    propertyNames.length > 0 || Boolean(defaultValues?.propertyName);
  const categoryOptions = mergePaymentCategories(categories, defaultValues);

  return (
    <div className="rounded-xl border border-[#dce2da] bg-white p-5">
      <form action={formAction} className="space-y-4">
        {state.error ? (
          <p className="rounded-lg bg-[#fff0f0] px-3 py-2 text-sm text-[#c45c5c]">
            {state.error}
          </p>
        ) : null}
        <PropertyNameSelect
          propertyNames={propertyNames}
          defaultValue={defaultValues?.propertyName}
          listId="property-names-payment"
        />
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="支出カテゴリー" name="paymentCategoryId" required>
            <select
              name="paymentCategoryId"
              required
              defaultValue={defaultValues?.paymentCategoryId?.toString()}
              className="w-full rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm"
            >
              {categoryOptions.map((c) => (
                <option key={String(c.id)} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="金額（円）" name="amount" required>
            <FormattedAmountInput defaultValue={defaultValues?.amount} />
          </FormField>
          <FormField label="対象月" name="targetMonth" required>
            <input
              name="targetMonth"
              type="month"
              required
              defaultValue={defaultValues?.targetMonth}
              className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
            />
          </FormField>
          <FormField label="出金日" name="paidAt" required>
            <input
              name="paidAt"
              type="date"
              required
              defaultValue={defaultValues?.paidAt}
              className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
            />
          </FormField>
          <FormField label="支払先" name="payee">
            <input
              name="payee"
              defaultValue={defaultValues?.payee ?? undefined}
              className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
            />
          </FormField>
        </div>
        <FormField label="メモ" name="memo">
          <textarea
            name="memo"
            rows={3}
            defaultValue={defaultValues?.memo ?? undefined}
            className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
          />
        </FormField>
        {canSubmit ? (
          <FormActions
            cancelHref={cancelHref}
            submitLabel={defaultValues ? "保存" : "登録"}
          />
        ) : null}
      </form>
      {deleteFormAction ? <DeleteRecordForm action={deleteFormAction} /> : null}
    </div>
  );
}