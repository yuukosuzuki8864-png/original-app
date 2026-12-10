"use client";

import { useActionState, useCallback, useMemo, useState } from "react";
import type { ActionState } from "@/lib/actions/income";
import { DeleteRecordForm } from "@/components/forms/delete-record-form";
import { FormActions } from "@/components/forms/form-actions";
import { FormattedAmountInput } from "@/components/forms/formatted-amount-input";
import { FormField } from "@/components/forms/form-field";
import { PropertyNameSelect } from "@/components/forms/property-name-select";
import { ReturnToField } from "@/components/forms/return-to-field";
import { PAYMENT_AMOUNT_PREFILL_CATEGORY_NAMES } from "@/lib/constants";
import type { LastMonthPaymentAmount } from "@/lib/queries/lookups";
import type { PropertyOption } from "@/lib/property-types";

type Category = { id: bigint; name: string };

type IncomeDefaults = {
  incomeCategoryId: bigint;
  incomeCategoryName?: string;
  amount: number;
  propertyId: bigint;
  targetMonth: string;
  receivedAt: string;
  memo: string | null;
};

type PaymentDefaults = {
  paymentCategoryId: bigint;
  paymentCategoryName?: string;
  amount: number;
  propertyId: bigint;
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

type PropertyRent = { id: bigint; name: string; monthlyRent: number };

const paymentPrefillCategoryNames = new Set<string>(PAYMENT_AMOUNT_PREFILL_CATEGORY_NAMES);

export function IncomeForm({
  action,
  categories,
  properties,
  propertyRents = [],
  cancelHref,
  returnTo,
  defaultValues,
  deleteFormAction,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  categories: Category[];
  properties: PropertyOption[];
  propertyRents?: PropertyRent[];
  cancelHref: string;
  returnTo?: string;
  defaultValues?: Partial<IncomeDefaults>;
  deleteFormAction?: () => Promise<void>;
}) {
  const [state, formAction] = useActionState(action, {});
  const canSubmit = properties.length > 0 || defaultValues?.propertyId !== undefined;
  const categoryOptions = mergeIncomeCategories(categories, defaultValues);

  const rentByPropertyId = useMemo(
    () => new Map(propertyRents.map((p) => [String(p.id), p.monthlyRent])),
    [propertyRents],
  );

  const isEditing = defaultValues?.incomeCategoryId !== undefined;
  const defaultPropertyId =
    defaultValues?.propertyId !== undefined ? String(defaultValues.propertyId) : undefined;

  const [propertyId, setPropertyId] = useState(defaultPropertyId ?? "");
  const [categoryId, setCategoryId] = useState(
    defaultValues?.incomeCategoryId !== undefined ? String(defaultValues.incomeCategoryId) : "",
  );
  const [amountDigits, setAmountDigits] = useState(
    defaultValues?.amount !== undefined ? String(defaultValues.amount) : "",
  );

  const syncAmountWithSelection = useCallback(
    (nextPropertyId: string, nextCategoryId: string, trigger: "property" | "category") => {
      const category = categoryOptions.find((c) => String(c.id) === nextCategoryId);
      if (category?.name !== "家賃") {
        if (trigger === "category") {
          setAmountDigits("");
        }
        return;
      }
      if (!nextPropertyId) {
        setAmountDigits("");
        return;
      }
      const rent = rentByPropertyId.get(nextPropertyId);
      if (rent !== undefined) {
        setAmountDigits(String(rent));
      }
    },
    [categoryOptions, rentByPropertyId],
  );

  return (
    <div className="rounded-xl border border-[#dce2da] bg-white p-5">
      <form action={formAction} className="space-y-4">
        {returnTo ? <ReturnToField returnTo={returnTo} /> : null}
        {state.error ? (
          <p className="rounded-lg bg-[#fff0f0] px-3 py-2 text-sm text-[#c45c5c]">{state.error}</p>
        ) : null}
        <PropertyNameSelect
          properties={properties}
          defaultPropertyId={defaultPropertyId}
          value={propertyId}
          placeholderOption={!isEditing}
          onValueChange={(id) => {
            setPropertyId(id);
            syncAmountWithSelection(id, categoryId, "property");
          }}
          listId="property-names-income"
        />
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="収入カテゴリー" name="incomeCategoryId" required>
            <select
              name="incomeCategoryId"
              required
              value={categoryId}
              onChange={(event) => {
                const next = event.target.value;
                setCategoryId(next);
                syncAmountWithSelection(propertyId, next, "category");
              }}
              className="w-full rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm"
            >
              {!isEditing ? <option value="">選択してください</option> : null}
              {categoryOptions.map((c) => (
                <option key={String(c.id)} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="金額（円）" name="amount" required>
            <FormattedAmountInput digits={amountDigits} onDigitsChange={setAmountDigits} />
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
          <FormActions cancelHref={cancelHref} submitLabel={defaultValues ? "保存" : "登録"} />
        ) : null}
      </form>
      {deleteFormAction ? <DeleteRecordForm action={deleteFormAction} /> : null}
    </div>
  );
}

export function PaymentForm({
  action,
  categories,
  properties,
  lastMonthPayments = [],
  cancelHref,
  returnTo,
  defaultValues,
  deleteFormAction,
}: {
  action: (
    prev: import("@/lib/actions/payment").ActionState,
    formData: FormData,
  ) => Promise<import("@/lib/actions/payment").ActionState>;
  categories: Category[];
  properties: PropertyOption[];
  lastMonthPayments?: LastMonthPaymentAmount[];
  cancelHref: string;
  returnTo?: string;
  defaultValues?: Partial<PaymentDefaults>;
  deleteFormAction?: () => Promise<void>;
}) {
  const [state, formAction] = useActionState(action, {});
  const canSubmit = properties.length > 0 || defaultValues?.propertyId !== undefined;
  const categoryOptions = mergePaymentCategories(categories, defaultValues);

  const amountByPropertyAndCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of lastMonthPayments) {
      map.set(`${row.propertyId}\0${row.paymentCategoryId}`, row.amount);
    }
    return map;
  }, [lastMonthPayments]);

  const isEditing = defaultValues?.paymentCategoryId !== undefined;
  const defaultPropertyId =
    defaultValues?.propertyId !== undefined ? String(defaultValues.propertyId) : undefined;

  const [propertyId, setPropertyId] = useState(defaultPropertyId ?? "");
  const [categoryId, setCategoryId] = useState(
    defaultValues?.paymentCategoryId !== undefined ? String(defaultValues.paymentCategoryId) : "",
  );
  const [amountDigits, setAmountDigits] = useState(
    defaultValues?.amount !== undefined ? String(defaultValues.amount) : "",
  );

  const syncAmountWithSelection = useCallback(
    (nextPropertyId: string, nextCategoryId: string, trigger: "property" | "category") => {
      const category = categoryOptions.find((c) => String(c.id) === nextCategoryId);
      if (!category || !paymentPrefillCategoryNames.has(category.name)) {
        if (trigger === "category") {
          setAmountDigits("");
        }
        return;
      }
      if (!nextPropertyId) {
        setAmountDigits("");
        return;
      }
      const amount = amountByPropertyAndCategory.get(`${nextPropertyId}\0${nextCategoryId}`);
      setAmountDigits(amount !== undefined ? String(amount) : "");
    },
    [amountByPropertyAndCategory, categoryOptions],
  );

  return (
    <div className="rounded-xl border border-[#dce2da] bg-white p-5">
      <form action={formAction} className="space-y-4">
        {returnTo ? <ReturnToField returnTo={returnTo} /> : null}
        {state.error ? (
          <p className="rounded-lg bg-[#fff0f0] px-3 py-2 text-sm text-[#c45c5c]">{state.error}</p>
        ) : null}
        <PropertyNameSelect
          properties={properties}
          defaultPropertyId={defaultPropertyId}
          value={propertyId}
          placeholderOption={!isEditing}
          onValueChange={(id) => {
            setPropertyId(id);
            syncAmountWithSelection(id, categoryId, "property");
          }}
          listId="property-names-payment"
        />
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="支出カテゴリー" name="paymentCategoryId" required>
            <select
              name="paymentCategoryId"
              required
              value={categoryId}
              onChange={(event) => {
                const next = event.target.value;
                setCategoryId(next);
                syncAmountWithSelection(propertyId, next, "category");
              }}
              className="w-full rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm"
            >
              {!isEditing ? <option value="">選択してください</option> : null}
              {categoryOptions.map((c) => (
                <option key={String(c.id)} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="金額（円）" name="amount" required>
            <FormattedAmountInput digits={amountDigits} onDigitsChange={setAmountDigits} />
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
          <FormActions cancelHref={cancelHref} submitLabel={defaultValues ? "保存" : "登録"} />
        ) : null}
      </form>
      {deleteFormAction ? <DeleteRecordForm action={deleteFormAction} /> : null}
    </div>
  );
}
