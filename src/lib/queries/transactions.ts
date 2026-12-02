import { connection } from "next/server";
import { DEMO_USER_ID } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export async function listIncomes() {
  await connection();
  return prisma.income.findMany({
    where: { userId: DEMO_USER_ID },
    include: { incomeCategory: true },
    orderBy: [{ targetMonth: "desc" }, { receivedAt: "desc" }],
  });
}

export async function listPayments() {
  await connection();
  return prisma.payment.findMany({
    where: { userId: DEMO_USER_ID },
    include: { paymentCategory: true },
    orderBy: [{ targetMonth: "desc" }, { paidAt: "desc" }],
  });
}