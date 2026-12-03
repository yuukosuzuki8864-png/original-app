"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  PROPERTY_TYPE_FILTER_OPTIONS,
  type PropertyTypeFilter,
} from "@/lib/constants";

export function PropertiesToolbar({
  typeFilter,
}: {
  typeFilter: PropertyTypeFilter;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function pushType(nextType: PropertyTypeFilter) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextType === "全物件") {
      params.delete("type");
    } else {
      params.set("type", nextType);
    }
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
      <div className="flex items-center gap-2">
        <label htmlFor="properties-type-filter" className="text-sm text-[#7c8985]">
          物件
        </label>
        <select
          id="properties-type-filter"
          value={typeFilter}
          onChange={(e) => pushType(e.target.value as PropertyTypeFilter)}
          className="min-w-[9rem] rounded-lg border border-[#dce2da] bg-white px-3 py-2 text-sm font-medium text-[#354a43] shadow-sm"
        >
          {PROPERTY_TYPE_FILTER_OPTIONS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}