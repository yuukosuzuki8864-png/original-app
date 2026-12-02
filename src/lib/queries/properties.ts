import { connection } from "next/server";
import { DEMO_USER_ID } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export async function listProperties() {
  await connection();
  return prisma.property.findMany({
    where: { userId: DEMO_USER_ID },
    include: { category: true, structure: true },
    orderBy: { name: "asc" },
  });
}