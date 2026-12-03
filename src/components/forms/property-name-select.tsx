import Link from "next/link";
import { FormField } from "@/components/forms/form-field";

export function PropertyNameSelect({
  propertyNames,
  defaultValue,
  listId = "property-names",
}: {
  propertyNames: string[];
  defaultValue?: string;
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

  const options = mergeDefaultOption(propertyNames, defaultValue);

  return (
    <FormField label="物件名" name="propertyName" required>
      <select
        id={listId}
        name="propertyName"
        required
        defaultValue={defaultValue ?? options[0]}
        className="w-full rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm"
      >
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