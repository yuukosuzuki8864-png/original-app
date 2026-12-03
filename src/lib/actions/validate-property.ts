import { prisma } from "@/lib/prisma";

export async function assertUserPropertyName(
  userId: string,
  propertyName: string,
): Promise<string | null> {
  const trimmed = propertyName.trim();
  if (!trimmed) {
    return "物件を選択してください。";
  }

  const count = await prisma.property.count({
    where: { userId, name: trimmed },
  });

  if (count === 0) {
    return "選択した物件が見つかりません。物件管理から物件を登録してください。";
  }

  return null;
}