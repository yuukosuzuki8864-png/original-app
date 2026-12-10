import {
  INCOME_CATEGORY_NAMES,
  PAYMENT_AMOUNT_PREFILL_CATEGORY_NAMES,
  PAYMENT_CATEGORY_NAMES,
  PROPERTY_CATEGORY_NAMES,
  STRUCTURE_NAMES,
} from "@/lib/constants";
import type { PropertyOption } from "@/lib/property-types";
import { fetchPropertiesForUser } from "@/lib/queries/properties";
import { prisma } from "@/lib/prisma";

export async function listCategories() {
  const rows: { id: bigint; name: string }[] = [];

  for (const name of PROPERTY_CATEGORY_NAMES) {
    let row = await prisma.category.findFirst({ where: { name } });
    if (!row) {
      row = await prisma.category.create({ data: { name } });
    }
    rows.push({ id: row.id, name: row.name });
  }

  return rows;
}

export async function listStructures() {
  const rows: { id: bigint; name: string }[] = [];

  for (const name of STRUCTURE_NAMES) {
    let row = await prisma.structure.findFirst({ where: { name } });
    if (!row) {
      row = await prisma.structure.create({ data: { name } });
    }
    rows.push({ id: row.id, name: row.name });
  }

  return rows;
}

export async function listPropertyMonthlyRentsForUser(userId: string) {
  const properties = await fetchPropertiesForUser(userId);
  return properties.map((p) => ({
    id: p.id,
    name: p.name,
    monthlyRent: p.monthlyRent,
  }));
}

export async function listIncomeCategories() {
  const rows: { id: bigint; name: string }[] = [];

  for (const name of INCOME_CATEGORY_NAMES) {
    let row = await prisma.incomeCategory.findFirst({ where: { name } });
    if (!row) {
      row = await prisma.incomeCategory.create({ data: { name } });
    }
    rows.push({ id: row.id, name: row.name });
  }

  return rows;
}

export async function listPaymentCategories() {
  const rows: { id: bigint; name: string }[] = [];

  for (const name of PAYMENT_CATEGORY_NAMES) {
    let row = await prisma.paymentCategory.findFirst({ where: { name } });
    if (!row) {
      row = await prisma.paymentCategory.create({ data: { name } });
    }
    rows.push({ id: row.id, name: row.name });
  }

  return rows;
}

export async function listPropertyOptionsForUser(userId: string): Promise<PropertyOption[]> {
  const properties = await fetchPropertiesForUser(userId);
  return properties.map((p) => ({ id: p.id, name: p.name }));
}

export type LastMonthPaymentAmount = {
  propertyId: bigint;
  paymentCategoryId: bigint;
  amount: number;
};

/** 先月の支出（管理費・保険料・ローン利息）を物件×カテゴリーごとに1件ずつ返す */
export async function listLastMonthPaymentAmountsForUser(
  userId: string,
): Promise<LastMonthPaymentAmount[]> {
  const now = new Date();
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

  const categories = await prisma.paymentCategory.findMany({
    where: { name: { in: [...PAYMENT_AMOUNT_PREFILL_CATEGORY_NAMES] } },
    select: { id: true },
  });
  const categoryIds = categories.map((c) => c.id);
  if (categoryIds.length === 0) {
    return [];
  }

  const payments = await prisma.payment.findMany({
    where: {
      userId,
      paymentCategoryId: { in: categoryIds },
      targetMonth: { gte: prevStart, lte: prevEnd },
    },
    orderBy: { paidAt: "desc" },
    select: {
      propertyId: true,
      paymentCategoryId: true,
      amount: true,
    },
  });

  const seen = new Set<string>();
  const result: LastMonthPaymentAmount[] = [];
  for (const row of payments) {
    const key = `${row.propertyId}\0${row.paymentCategoryId}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(row);
  }
  return result;
}
