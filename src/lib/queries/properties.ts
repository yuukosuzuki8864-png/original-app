import { connection } from "next/server";
import { getCurrentUserId } from "@/lib/auth/session";
import { sortByPropertyName } from "@/lib/property-name-order";
import { prisma } from "@/lib/prisma";

const propertyListInclude = {
  category: true,
  structure: true,
  _count: { select: { incomes: true, payments: true } },
} as const;

/** DB 取得順（登録順）ではなく、物件名で並べ替えた一覧を返す */
export async function fetchPropertiesForUser(userId: string) {
  const rows = await prisma.property.findMany({
    where: { userId },
    include: propertyListInclude,
  });
  return sortByPropertyName(rows);
}

export async function listProperties() {
  await connection();
  const userId = await getCurrentUserId();
  return fetchPropertiesForUser(userId);
}

export async function getPropertyById(id: bigint) {
  const userId = await getCurrentUserId();
  return prisma.property.findFirst({
    where: { id, userId },
    include: {
      category: true,
      structure: true,
      _count: { select: { incomes: true, payments: true } },
    },
  });
}
