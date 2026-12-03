"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/properties";
import { DeleteRecordForm } from "@/components/forms/delete-record-form";
import { FormActions } from "@/components/forms/form-actions";
import { FormattedAmountInput } from "@/components/forms/formatted-amount-input";
import { FormField } from "@/components/forms/form-field";

type Category = { id: bigint; name: string };
type Structure = { id: bigint; name: string };

type PropertyValues = {
  categoryId: bigint;
  structureId: bigint;
  name: string;
  address: string;
  monthlyRent: number;
  roomCount: number | null;
  postalCode: string | null;
  area: number | null;
  buildingAge: number | null;
};

export function PropertyForm({
  action,
  categories,
  structures,
  cancelHref,
  submitLabel,
  defaultValues,
  deleteFormAction,
  currentStructure,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  categories: Category[];
  structures: Structure[];
  cancelHref: string;
  submitLabel: string;
  defaultValues?: Partial<PropertyValues>;
  currentStructure?: { id: bigint; name: string };
  deleteFormAction?: () => Promise<void>;
}) {
  const [state, formAction] = useActionState(action, {});
  const structureOptions = mergeStructures(structures, currentStructure);

  return (
    <div className="rounded-xl border border-[#dce2da] bg-white p-5">
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p className="rounded-lg bg-[#fff0f0] px-3 py-2 text-sm text-[#c45c5c]">{state.error}</p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="物件名" name="name" required>
          <input
            name="name"
            required
            defaultValue={defaultValues?.name}
            className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
          />
        </FormField>
        <FormField label="月収（円）" name="monthlyRent" required>
          <FormattedAmountInput
            name="monthlyRent"
            defaultValue={defaultValues?.monthlyRent}
          />
        </FormField>
      </div>
      <FormField label="住所" name="address" required>
        <input
          name="address"
          required
          defaultValue={defaultValues?.address}
          className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
        />
      </FormField>
      <hr className="border-[#eceeed]" />
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="種別" name="categoryId" required>
          <select
            name="categoryId"
            required
            defaultValue={defaultValues?.categoryId?.toString()}
            className="w-full rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm"
          >
            {categories.map((c) => (
              <option key={String(c.id)} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="構造" name="structureId" required>
          <select
            name="structureId"
            required
            defaultValue={defaultValues?.structureId?.toString()}
            className="w-full rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm"
          >
            {structureOptions.map((s) => (
              <option key={String(s.id)} value={String(s.id)}>
                {s.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="郵便番号" name="postalCode">
          <input
            name="postalCode"
            defaultValue={defaultValues?.postalCode ?? undefined}
            className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
          />
        </FormField>
        <FormField label="部屋数" name="roomCount">
          <input
            name="roomCount"
            type="number"
            defaultValue={defaultValues?.roomCount ?? undefined}
            className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
          />
        </FormField>
        <FormField label="面積（㎡）" name="area">
          <input
            name="area"
            type="number"
            step="0.01"
            defaultValue={defaultValues?.area ?? undefined}
            className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
          />
        </FormField>
        <FormField label="築年数" name="buildingAge">
          <input
            name="buildingAge"
            type="number"
            defaultValue={defaultValues?.buildingAge ?? undefined}
            className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
          />
        </FormField>
      </div>
      <FormActions cancelHref={cancelHref} submitLabel={submitLabel} />
    </form>
    {deleteFormAction ? <DeleteRecordForm action={deleteFormAction} /> : null}
    </div>
  );
}

function mergeStructures(
  structures: Structure[],
  current?: { id: bigint; name: string },
): Structure[] {
  if (!current) return structures;
  if (structures.some((s) => s.id === current.id)) return structures;
  return [current, ...structures];
}