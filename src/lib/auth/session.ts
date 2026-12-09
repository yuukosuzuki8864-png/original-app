import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/constants";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export { SESSION_COOKIE };

export async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionId) return null;

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
  });

  if (!session || session.expiresAt < new Date()) {
    cookieStore.delete(SESSION_COOKIE);
    if (session) {
      await prisma.session
        .delete({ where: { id: sessionId } })
        .catch(() => undefined);
    }
    return null;
  }

  return session.userId;
}

/** ログイン必須のサーバー処理用（Cookie が無ければ失敗） */
export async function getCurrentUserId(): Promise<string> {
  const id = await getSessionUserId();
  if (!id) redirect("/signin");
  return id;
}