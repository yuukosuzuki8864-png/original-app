/**
 * Vercel Cron 用: デモユーザーの物件・収支データを毎日リセットする。
 * Authorization: Bearer ${CRON_SECRET} が一致しない場合は 401。
 */
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { resetDemoUserData } from "@/lib/demo/reset-demo-data";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function safeEqualSecret(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

//クローン用の認証
function isAuthorizedCron(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return false;
  const token = header.slice("Bearer ".length);
  return safeEqualSecret(token, secret);
}

//クローン用のデータリセット
export async function GET(request: Request) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await resetDemoUserData(prisma);
    return NextResponse.json({ ok: true, ...summary });
  } catch (e) {
    console.error("[cron/reset-demo]", e);
    const message = e instanceof Error ? e.message : "reset failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}