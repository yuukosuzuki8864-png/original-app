import {
  PROPERTY_TYPE_FILTER_OPTIONS,
  type PropertyTypeFilter,
} from "@/lib/constants";
import { targetMonthKey } from "@/lib/format";
import type { listIncomes } from "@/lib/queries/transactions";
import type { listProperties } from "@/lib/queries/properties";

type Income = Awaited<ReturnType<typeof listIncomes>>[number];
type Property = Awaited<ReturnType<typeof listProperties>>[number];

export function normalizePropertyTypeFilter(
  value: string | undefined,
): PropertyTypeFilter {
  if (
    value &&
    (PROPERTY_TYPE_FILTER_OPTIONS as readonly string[]).includes(value)
  ) {
    return value as PropertyTypeFilter;
  }
  return "全物件";
}

export function filterPropertiesByType(
  properties: Property[],
  typeFilter: PropertyTypeFilter,
): Property[] {
  if (typeFilter === "全物件") return properties;
  return properties.filter((p) => p.category.name === typeFilter);
}

export const ALL_PROPERTIES_LABEL = "全物件";

export function normalizePropertyNameFilter(
  value: string | undefined,
  registeredNames: readonly string[],
): string {
  if (!value || value === ALL_PROPERTIES_LABEL) {
    return ALL_PROPERTIES_LABEL;
  }
  if (registeredNames.includes(value)) {
    return value;
  }
  return ALL_PROPERTIES_LABEL;
}

export function filterPropertiesByName(
  properties: Property[],
  propertyFilter: string,
): Property[] {
  if (propertyFilter === ALL_PROPERTIES_LABEL) {
    return properties;
  }
  return properties.filter((p) => p.name === propertyFilter);
}

export function filterIncomesForView(
  incomes: Income[],
  selectedMonth: Date,
  propertyFilter: string,
): Income[] {
  const monthKey = targetMonthKey(selectedMonth);

  return incomes.filter((income) => {
    if (targetMonthKey(income.targetMonth) !== monthKey) return false;
    if (
      propertyFilter !== ALL_PROPERTIES_LABEL &&
      income.propertyName !== propertyFilter
    ) {
      return false;
    }
    return true;
  });
}

export type IncomeMonthSummary = {
  expectedTotal: number;
  expectedPropertyCount: number;
  receivedTotal: number;
  receivedRecordCount: number;
  unpaidTotal: number;
  unpaidPropertyCount: number;
  progressPct: number;
  allReceived: boolean;
};

export function summarizeIncomeMonth(
  filteredIncomes: Income[],
  filteredProperties: Property[],
): IncomeMonthSummary {
  const expectedTotal = filteredProperties.reduce((s, p) => s + p.monthlyRent, 0);
  const receivedTotal = filteredIncomes.reduce((s, i) => s + i.amount, 0);

  const receivedByProperty = new Map<string, number>();
  for (const income of filteredIncomes) {
    receivedByProperty.set(
      income.propertyName,
      (receivedByProperty.get(income.propertyName) ?? 0) + income.amount,
    );
  }

  let unpaidPropertyCount = 0;
  for (const property of filteredProperties) {
    const received = receivedByProperty.get(property.name) ?? 0;
    if (received < property.monthlyRent) unpaidPropertyCount += 1;
  }

  const unpaidTotal = Math.max(0, expectedTotal - receivedTotal);
  const denom = filteredProperties.length;
  const progressPct =
    denom === 0
      ? filteredIncomes.length > 0
        ? 100
        : 0
      : Math.min(
          100,
          Math.round(
            ((denom - unpaidPropertyCount) / denom) * 1000,
          ) / 10,
        );

  return {
    expectedTotal,
    expectedPropertyCount: filteredProperties.length,
    receivedTotal,
    receivedRecordCount: filteredIncomes.length,
    unpaidTotal,
    unpaidPropertyCount,
    progressPct,
    allReceived:
      filteredProperties.length > 0 &&
      unpaidPropertyCount === 0 &&
      unpaidTotal === 0,
  };
}