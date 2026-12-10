import Link from "next/link";
import { FormField } from "@/components/forms/form-field";
import type { PropertyOption } from "@/lib/property-types";
import { comparePropertyNames } from "@/lib/property-name-order";

export function PropertyNameSelect({
  properties,
  defaultPropertyId,
  value,
  onValueChange,
  placeholderOption = false,
  listId = "property-select",
}: {
  properties: PropertyOption[];
  defaultPropertyId?: string;
  value?: string;
  onValueChange?: (propertyId: string) => void;
  /** 先頭に「選択してください」（value=""）を表示 */
  placeholderOption?: boolean;
  listId?: string;
}) {
  if (properties.length === 0 && !defaultPropertyId) {
    return (
      <div
        className="rounded-xl border border-[#e8bcbc] bg-[#fff5f5] px-4 py-4 text-sm text-[#c45c5c]"
        role="alert"
      >
        <p className="font-medium">物件が登録されていません。</p>
        <p className="mt-1 text-[#a04a4a]">
          収入・支出を記録する前に、物件管理から物件を登録してください。
        </p>
        <Link
          href="/properties/new"
          className="mt-3 inline-flex h-10 items-center rounded-full bg-[#65966a] px-4 text-sm font-medium text-white"
        >
          物件を登録する
        </Link>
      </div>
    );
  }

  const options = mergeDefaultOption(sortProperties(properties), defaultPropertyId ?? value);
  const controlled = value !== undefined;

  return (
    <FormField label="物件名" name="propertyId" required>
      <select
        id={listId}
        name="propertyId"
        required
        value={controlled ? value : undefined}
        defaultValue={
          controlled
            ? undefined
            : (defaultPropertyId ?? (options[0] ? String(options[0].id) : undefined))
        }
        onChange={onValueChange ? (event) => onValueChange(event.target.value) : undefined}
        className="w-full rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm"
      >
        {placeholderOption ? <option value="">選択してください</option> : null}
        {options.map((property) => (
          <option key={String(property.id)} value={String(property.id)}>
            {property.name}
          </option>
        ))}
      </select>
    </FormField>
  );
}

function sortProperties(properties: PropertyOption[]): PropertyOption[] {
  return [...properties].sort((a, b) => comparePropertyNames(a.name, b.name));
}

function mergeDefaultOption(
  properties: PropertyOption[],
  defaultPropertyId?: string,
): PropertyOption[] {
  if (!defaultPropertyId) {
    return properties;
  }
  if (properties.some((p) => String(p.id) === defaultPropertyId)) {
    return properties;
  }
  return [{ id: BigInt(defaultPropertyId), name: "（削除済みの物件）" }, ...properties];
}
