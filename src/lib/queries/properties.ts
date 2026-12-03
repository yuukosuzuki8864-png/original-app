import { connection } from "next/server";
import { getCurrentUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function listProperties() {
  await connection();
  const userId = await getCurrentUserId();
  return prisma.property.findMany({
    where: { userId },
    include: { category: true, structure: true },
    orderBy: { name: "asc" },
  });
}

export async function getPropertyById(id: bigint) {
  const userId = await getCurrentUserId();
  return prisma.property.findFirst({
    where: { id, userId },
    include: { category: true, structure: true },
  });
}