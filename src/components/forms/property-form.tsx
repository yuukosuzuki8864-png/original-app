"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/properties";
import { DeleteRecordForm } from "@/components/forms/delete-record-form";
import { FormActions } from "@/components/forms/form-actions";
import { FormattedAmountInput } from "@/components/forms/formatted-amount-input";
import { FormField } from "@/components/forms/form-field";
import { ReturnToField } from "@/components/forms/return-to-field";

type Category = { id: bigint; name: string };
type Structure = { id: bigint; name: string };

const fieldClass =
  "w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm placeholder:font-extralight placeholder:text-[#c5ccc8]";

const selectClass =
  "w-full rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm text-[#354a43]";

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
  returnTo,
  submitLabel,
  defaultValues,
  deleteFormAction,
  deleteConfirmMessage,
  currentStructure,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  categories: Category[];
  structures: Structure[];
  cancelHref: string;
  returnTo?: string;
  submitLabel: string;
  defaultValues?: Partial<PropertyValues>;
  currentStructure?: { id: bigint; name: string };
  deleteFormAction?: () => Promise<void>;
  deleteConfirmMessage?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  const structureOptions = mergeStructures(structures, currentStructure);

  return (
    <div className="rounded-xl border border-[#dce2da] bg-white p-5">
      <form action={formAction} className="space-y-4">
        {returnTo ? <ReturnToField returnTo={returnTo} /> : null}
        {state.error ? (
          <p className="rounded-lg bg-[#fff0f0] px-3 py-2 text-sm text-[#c45c5c]">{state.error}</p>
        ) : null}
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="物件名" name="name" required>
            <input
              name="name"
              required
              defaultValue={defaultValues?.name}
              placeholder="西新宿ハイツ101"
              className={fieldClass}
            />
          </FormField>
          <FormField label="想定家賃（円）" name="monthlyRent" required>
            <FormattedAmountInput
              name="monthlyRent"
              defaultValue={defaultValues?.monthlyRent}
              placeholder="85,000"
            />
          </FormField>
        </div>
        <FormField label="住所" name="address" required>
          <input
            name="address"
            required
            defaultValue={defaultValues?.address}
            placeholder="東京都新宿区西新宿2-8-1"
            className={fieldClass}
          />
        </FormField>
        <hr className="border-[#eceeed]" />
        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="種別" name="categoryId" required>
            <select
              name="categoryId"
              required
              defaultValue={defaultValues?.categoryId?.toString() ?? ""}
              className={selectClass}
            >
              <option value="" disabled>
                選択してください
              </option>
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
              defaultValue={defaultValues?.structureId?.toString() ?? ""}
              className={selectClass}
            >
              <option value="" disabled>
                選択してください
              </option>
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
              placeholder="160-0023"
              className={fieldClass}
            />
          </FormField>
          <FormField label="部屋数" name="roomCount">
            <input
              name="roomCount"
              type="number"
              defaultValue={defaultValues?.roomCount ?? undefined}
              placeholder="8"
              className={fieldClass}
            />
          </FormField>
          <FormField label="面積（㎡）" name="area">
            <input
              name="area"
              type="number"
              step="0.01"
              defaultValue={defaultValues?.area ?? undefined}
              placeholder="120.5"
              className={fieldClass}
            />
          </FormField>
          <FormField label="築年数" name="buildingAge">
            <input
              name="buildingAge"
              type="number"
              defaultValue={defaultValues?.buildingAge ?? undefined}
              placeholder="15"
              className={fieldClass}
            />
          </FormField>
        </div>
        <FormActions cancelHref={cancelHref} submitLabel={submitLabel} />
      </form>
      {deleteFormAction ? (
        <DeleteRecordForm action={deleteFormAction} confirmMessage={deleteConfirmMessage} />
      ) : null}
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
