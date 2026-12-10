/**
 * 収入一覧画面の表示ロジック（Server Component から利用）。
 * URL の物件種別・物件名・表示月でレコードを絞り込み、家賃ベースの入金進捗を集計する。
 */
import { PROPERTY_TYPE_FILTER_OPTIONS, type PropertyTypeFilter } from "@/lib/constants";
import { targetMonthKey } from "@/lib/format";
import {
  sortByPropertyName,
  sortPropertyNames,
  sortRecordsByProperty,
} from "@/lib/property-name-order";
import type { listIncomes } from "@/lib/queries/transactions";
import type { listProperties } from "@/lib/queries/properties";

type Income = Awaited<ReturnType<typeof listIncomes>>[number];
type Property = Awaited<ReturnType<typeof listProperties>>[number];

export function normalizePropertyTypeFilter(value: string | undefined): PropertyTypeFilter {
  if (value && (PROPERTY_TYPE_FILTER_OPTIONS as readonly string[]).includes(value)) {
    return value as PropertyTypeFilter;
  }
  return "全物件";
}

export function filterPropertiesByType(
  properties: Property[],
  typeFilter: PropertyTypeFilter,
): Property[] {
  if (typeFilter === "全物件") return sortByPropertyName(properties);
  return sortByPropertyName(properties.filter((p) => p.category.name === typeFilter));
}

export const ALL_PROPERTIES_LABEL = "全物件";

/** ツールバー・フィルター用の物件名一覧（登録順ではなく名前順） */
export function propertyNamesInDisplayOrder(properties: Property[]): string[] {
  return sortPropertyNames(properties.map((p) => p.name));
}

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

export function filterPropertiesByName(properties: Property[], propertyFilter: string): Property[] {
  if (propertyFilter === ALL_PROPERTIES_LABEL) {
    return sortByPropertyName(properties);
  }
  return sortByPropertyName(properties.filter((p) => p.name === propertyFilter));
}

export function filterIncomesForView(
  incomes: Income[],
  selectedMonth: Date,
  propertyFilter: string,
): Income[] {
  const monthKey = targetMonthKey(selectedMonth);

  const filtered = incomes.filter((income) => {
    if (targetMonthKey(income.targetMonth) !== monthKey) return false;
    if (propertyFilter !== ALL_PROPERTIES_LABEL && income.property.name !== propertyFilter) {
      return false;
    }
    return true;
  });
  return sortRecordsByProperty(filtered);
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

const RENT_INCOME_CATEGORY_NAME = "家賃";

/**
 * 選択月・フィルター後のサマリ。
 * 期待額は物件の月額家賃の合計。未払い判定は「家賃」カテゴリの入金のみ物件ごとに比較。
 */
export function summarizeIncomeMonth(
  filteredIncomes: Income[],
  filteredProperties: Property[],
): IncomeMonthSummary {
  const expectedTotal = filteredProperties.reduce((s, p) => s + p.monthlyRent, 0);
  const receivedTotal = filteredIncomes.reduce((s, i) => s + i.amount, 0);
  const rentReceivedTotal = filteredIncomes
    .filter((i) => i.incomeCategory.name === RENT_INCOME_CATEGORY_NAME)
    .reduce((s, i) => s + i.amount, 0);

  const rentReceivedByProperty = new Map<string, number>();
  for (const income of filteredIncomes) {
    if (income.incomeCategory.name !== RENT_INCOME_CATEGORY_NAME) {
      continue;
    }
    const name = income.property.name;
    rentReceivedByProperty.set(name, (rentReceivedByProperty.get(name) ?? 0) + income.amount);
  }

  let unpaidPropertyCount = 0;
  for (const property of filteredProperties) {
    const rentReceived = rentReceivedByProperty.get(property.name) ?? 0;
    if (rentReceived < property.monthlyRent) unpaidPropertyCount += 1;
  }

  const unpaidTotal = Math.max(0, expectedTotal - rentReceivedTotal);
  const denom = filteredProperties.length;
  const progressPct =
    denom === 0
      ? filteredIncomes.length > 0
        ? 100
        : 0
      : Math.min(100, Math.round(((denom - unpaidPropertyCount) / denom) * 1000) / 10);

  return {
    expectedTotal,
    expectedPropertyCount: filteredProperties.length,
    receivedTotal,
    receivedRecordCount: filteredIncomes.length,
    unpaidTotal,
    unpaidPropertyCount,
    progressPct,
    allReceived: filteredProperties.length > 0 && unpaidPropertyCount === 0 && unpaidTotal === 0,
  };
}
