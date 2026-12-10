import { getCurrentUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function getCurrentUserProfile() {
  const userId = await getCurrentUserId();
  return prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });
}
