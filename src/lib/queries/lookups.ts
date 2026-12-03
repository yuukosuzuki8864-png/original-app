import { INCOME_CATEGORY_NAMES, PAYMENT_CATEGORY_NAMES } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export async function listCategories() {
  return prisma.category.findMany({ orderBy: { id: "asc" } });
}

export async function listStructures() {
  return prisma.structure.findMany({ orderBy: { id: "asc" } });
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

export async function listPropertyNamesForUser(userId: string) {
  const rows = await prisma.property.findMany({
    where: { userId },
    select: { name: true },
    orderBy: { name: "asc" },
  });
  return rows.map((r) => r.name);
}