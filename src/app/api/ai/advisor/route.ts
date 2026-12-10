/**
 * ホームの AI アドバイザー用 POST API。
 * セッション必須。質問とクイックアクションを受け取り、ユーザーの収支コンテキスト付きで回答を返す。
 */
import { NextResponse } from "next/server";
import { buildAdvisorAnswer, type AdvisorQuickAction } from "@/lib/ai/advisor-answers";
import { getAdvisorContext } from "@/lib/queries/advisor-context";
import { getSessionUserId } from "@/lib/auth/session";

const QUICK_ACTIONS: AdvisorQuickAction[] = ["monthly-analysis", "property-profit", "weekly-news"];

function parseQuickAction(value: unknown): AdvisorQuickAction | undefined {
  if (typeof value !== "string") return undefined;
  return QUICK_ACTIONS.includes(value as AdvisorQuickAction)
    ? (value as AdvisorQuickAction)
    : undefined;
}

export async function POST(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 });
  const body = (await req.json()) as {
    question?: string;
    quickAction?: string;
  };

  const quickAction = parseQuickAction(body.quickAction);
  const question = body.question?.trim() ?? "";

  if (!quickAction && !question) {
    return NextResponse.json({ answer: "質問を入力してください。" }, { status: 400 });
  }

  // Prisma から今月の収支サマリ等を集め、ルール/LLM 双方で参照する
  const ctx = await getAdvisorContext();
  const result = await buildAdvisorAnswer(question, ctx, quickAction);

  return NextResponse.json(result);
}
