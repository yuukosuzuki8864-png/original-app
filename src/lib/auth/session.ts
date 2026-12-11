/**
 * セッション照合（第2段階）。
 * Cookie には session テーブルの ID のみ格納し、ここで DB を見て userId を返す。
 */
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/constants";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export { SESSION_COOKIE };

/** Cookie のセッション ID を DB と照合し、有効なら userId。無効なら null（Cookie は触らない） */
export async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionId) return null;

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
  });

  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await prisma.session.delete({ where: { id: sessionId } }).catch(() => undefined);
    }
    return null;
  }

  return session.userId;
}

/** データ操作・画面用。未ログインは /signin へリダイレクト */
export async function getCurrentUserId(): Promise<string> {
  const id = await getSessionUserId();
  if (!id) redirect("/signin");
  return id;
}
