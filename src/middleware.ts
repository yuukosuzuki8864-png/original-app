/**
 * ルート保護（第1段階）。
 * Cookie にセッション ID があるかだけを見る。有効期限や DB 上の存在は
 * サーバー処理側の getSessionUserId() で照合する（Edge では Prisma を使わない）。
 */
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";

/** 未ログイン専用（ログイン済みならホームへ戻す） */
const guestAuthPaths = ["/signin", "/signup"];
/** ログイン不要の認証系（パスワード再設定など） */
const openAuthPaths = ["/forgot-password", "/reset-password"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get(SESSION_COOKIE)?.value;

  const matches = (paths: string[]) =>
    paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const isGuestAuth = matches(guestAuthPaths);
  const isOpenAuth = matches(openAuthPaths);
  const isPublic = isGuestAuth || isOpenAuth;

  // 未ログインで保護ページ → サインインへ（戻り先を next に保持）
  if (!session && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/signin";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // ログイン済みでサインイン/新規登録 → 二重ログイン防止
  if (session && isGuestAuth) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // 静的アセット・PWA・API は除外（API は route 内で getSessionUserId を使う）
    "/((?!_next/static|_next/image|favicon.ico|icons|manifest.webmanifest|sw.js|api).*)",
  ],
};
