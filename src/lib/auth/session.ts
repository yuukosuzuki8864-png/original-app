import { cookies } from "next/headers";
import { DEMO_USER_ID, SESSION_COOKIE } from "@/lib/constants";

export { SESSION_COOKIE };

export async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value ?? null;
}

/** ログイン必須のサーバー処理用（未ログイン時はデモユーザーにフォールバック） */
export async function getCurrentUserId(): Promise<string> {
  return (await getSessionUserId()) ?? DEMO_USER_ID;
}