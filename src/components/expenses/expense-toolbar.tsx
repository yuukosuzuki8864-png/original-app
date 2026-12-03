"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ALL_PROPERTIES_LABEL } from "@/lib/income-view";
import {
  addMonthsToTargetMonth,
  formatYearMonthSpaced,
  isCurrentTargetMonth,
  parseMonthSearchParam,
  targetMonthKey,
} from "@/lib/format";
import { sortPropertyNames } from "@/lib/property-name-order";

export function ExpenseToolbar({
  monthParam,
  propertyFilter,
  propertyNames,
}: {
  monthParam: string | undefined;
  propertyFilter: string;
  propertyNames: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedMonth = parseMonthSearchParam(monthParam);
  const orderedPropertyNames = sortPropertyNames(propertyNames);

  function pushView(nextMonth: Date, nextProperty: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("month", targetMonthKey(nextMonth));
    if (nextProperty === ALL_PROPERTIES_LABEL) {
      params.delete("property");
    } else {
      params.set("property", nextProperty);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-label="前の月"
          onClick={() =>
            pushView(addMonthsToTargetMonth(selectedMonth, -1), propertyFilter)
          }
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#dce2da] bg-white text-[#354a43] shadow-sm transition hover:bg-[#f6faf4]"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
        <p className="min-w-[8.5rem] text-center text-lg font-bold text-[#354a43]">
          {formatYearMonthSpaced(selectedMonth)}
        </p>
        <button
          type="button"
          aria-label="次の月"
          onClick={() =>
            pushView(addMonthsToTargetMonth(selectedMonth, 1), propertyFilter)
          }
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#dce2da] bg-white text-[#354a43] shadow-sm transition hover:bg-[#f6faf4]"
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
        {isCurrentTargetMonth(selectedMonth) ? (
          <span className="rounded-full border border-[#dce2da] bg-[#f3f7f0] px-3 py-1 text-xs text-[#7c8985]">
            今月
          </span>
        ) : (
          <button
            type="button"
            className="rounded-full border border-[#dce2da] bg-white px-3 py-1 text-xs text-[#65966a] transition hover:bg-[#f6faf4]"
            onClick={() =>
              pushView(parseMonthSearchParam(undefined), propertyFilter)
            }
          >
            今月へ
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="expense-property-filter" className="text-sm text-[#7c8985]">
          物件
        </label>
        <select
          id="expense-property-filter"
          value={propertyFilter}
          onChange={(e) => pushView(selectedMonth, e.target.value)}
          className="max-w-[12rem] min-w-[9rem] rounded-lg border border-[#dce2da] bg-white px-3 py-2 text-sm font-medium text-[#354a43] shadow-sm"
        >
          <option value={ALL_PROPERTIES_LABEL}>{ALL_PROPERTIES_LABEL}</option>
          {orderedPropertyNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}