import { connection } from "next/server";
import { getCurrentUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function listIncomes() {
  await connection();
  const userId = await getCurrentUserId();
  return prisma.income.findMany({
    where: { userId },
    include: { incomeCategory: true, property: true },
    orderBy: [{ updatedAt: "desc" }, { targetMonth: "desc" }, { receivedAt: "desc" }],
  });
}

export async function getIncomeById(id: bigint) {
  const userId = await getCurrentUserId();
  return prisma.income.findFirst({
    where: { id, userId },
    include: { incomeCategory: true, property: true },
  });
}

export async function listPayments() {
  await connection();
  const userId = await getCurrentUserId();
  return prisma.payment.findMany({
    where: { userId },
    include: { paymentCategory: true, property: true },
    orderBy: [{ targetMonth: "desc" }, { paidAt: "desc" }],
  });
}

export async function getPaymentById(id: bigint) {
  const userId = await getCurrentUserId();
  return prisma.payment.findFirst({
    where: { id, userId },
    include: { paymentCategory: true, property: true },
  });
}
