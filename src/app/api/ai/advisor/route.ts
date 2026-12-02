import { NextResponse } from "next/server";
import { getDashboardData } from "@/lib/queries/dashboard";
import { listProperties } from "@/lib/queries/properties";
import { formatYen } from "@/lib/format";

export async function POST(req: Request) {
  const { question } = (await req.json()) as { question?: string };
  if (!question?.trim()) {
    return NextResponse.json({ answer: "質問を入力してください。" }, { status: 400 });
  }

  const [dashboard, properties] = await Promise.all([
    getDashboardData(),
    listProperties(),
  ]);

  const q = question.toLowerCase();
  let answer: string;

  if (question.includes("収支") || q.includes("balance")) {
    answer = `今月の収入は${formatYen(dashboard.summary.incomeTotal)}、支出は${formatYen(dashboard.summary.expenseTotal)}で、収支は${formatYen(dashboard.summary.balance)}です。`;
  } else if (question.includes("物件") || question.includes("収益")) {
    const top = [...properties].sort((a, b) => b.monthlyRent - a.monthlyRent)[0];
    answer = top
      ? `現時点で最も月収が高い物件は「${top.name}」（${formatYen(top.monthlyRent)}/月）です。`
      : "物件が登録されていません。";
  } else if (question.includes("支出")) {
    answer = `今月の支出合計は${formatYen(dashboard.summary.expenseTotal)}です。カテゴリ別の詳細は支出ページで確認できます。`;
  } else {
    answer =
      "ご質問ありがとうございます。収支・物件・支出についてお聞きください。例:「今月の収支を教えて」";
  }

  return NextResponse.json({ answer });
}