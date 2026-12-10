import { prisma } from "@/lib/prisma";

export async function assertUserPropertyId(
  userId: string,
  propertyId: bigint,
): Promise<string | null> {
  const row = await prisma.property.findFirst({
    where: { id: propertyId, userId },
    select: { id: true },
  });

  if (!row) {
    return "選択した物件が見つかりません。物件管理から物件を登録してください。";
  }

  return null;
}
