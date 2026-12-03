import Link from "next/link";
import { FormField } from "@/components/forms/form-field";
import { sortPropertyNames } from "@/lib/property-name-order";

export function PropertyNameSelect({
  propertyNames,
  defaultValue,
  value,
  onValueChange,
  placeholderOption = false,
  listId = "property-names",
}: {
  propertyNames: string[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (name: string) => void;
  /** 先頭に「選択してください」（value=""）を表示 */
  placeholderOption?: boolean;
  listId?: string;
}) {
  if (propertyNames.length === 0 && !defaultValue) {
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

  const options = mergeDefaultOption(
    sortPropertyNames(propertyNames),
    defaultValue ?? value,
  );
  const controlled = value !== undefined;

  return (
    <FormField label="物件名" name="propertyName" required>
      <select
        id={listId}
        name="propertyName"
        required
        value={controlled ? value : undefined}
        defaultValue={controlled ? undefined : defaultValue ?? options[0]}
        onChange={
          onValueChange
            ? (event) => onValueChange(event.target.value)
            : undefined
        }
        className="w-full rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm"
      >
        {placeholderOption ? (
          <option value="">選択してください</option>
        ) : null}
        {options.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </FormField>
  );
}

function mergeDefaultOption(names: string[], defaultValue?: string): string[] {
  if (!defaultValue || names.includes(defaultValue)) {
    return names;
  }
  return [defaultValue, ...names];
}