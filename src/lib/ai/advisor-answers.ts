/**
 * AI アドバイザーの回答生成。
 * 優先順位: (1) 週間ニュース系 → 外部取得 (2) OpenAI が使えるときは LLM
 * (3) キーワード・クイックアクションに応じたルールベース (4) 汎用フォールバック。
 * LLM 不可時はユーザー向けに理由付きの注釈を付ける。
 */
import { formatYen } from "@/lib/format";
import { comparePropertyNames } from "@/lib/property-name-order";
import type { AdvisorContext } from "@/lib/queries/advisor-context";
import {
  fetchWeeklyRealEstateNewsPayload,
  type RealEstateNewsItem,
} from "@/lib/ai/real-estate-news";
import { generateAdvisorLlmAnswer, isAdvisorLlmConfigured } from "@/lib/ai/advisor-llm";

export type AdvisorQuickAction = "monthly-analysis" | "property-profit" | "weekly-news";

export function normalizeQuestion(question: string): string {
  return question.trim().toLowerCase();
}

type QuestionIntent =
  | "news"
  | "monthly-analysis"
  | "income"
  | "expense"
  | "balance"
  | "top-property"
  | "worst-property"
  | "property-comparison"
  | "rent"
  | "tax";

//質問文のキーワードをスコアリングし、最もマッチした意図を返す（LLM 前のルール用）
function classifyQuestion(question: string): QuestionIntent | null {
  const q = normalizeQuestion(question);
  if (!q) return null;

  const scores = new Map<QuestionIntent, number>();
  const add = (intent: QuestionIntent, points: number) => {
    scores.set(intent, (scores.get(intent) ?? 0) + points);
  };

  if (
    /ニュース|news|ヘッドライン|市場動向/.test(q) ||
    (/最新/.test(q) && /(不動産|相場)/.test(q)) ||
    (/動向/.test(q) && /(不動産|マーケット|市場)/.test(q))
  ) {
    add("news", 5);
  }

  const ranksHigh = /(一番|最も|最高|トップ|ベスト|どの物件|哪)/.test(q);
  const ranksLow = /(低い|少ない|悪い|ワースト|最下|赤字).*(物件|収益)/.test(q);
  if (ranksHigh && ranksLow) add("worst-property", 8);
  else if (ranksHigh && /(収益|儲|利益|黒字|稼|儲か|おすすめ|成績|パフォーマンス)/.test(q)) {
    add("top-property", 8);
  } else if (ranksHigh && /物件/.test(q)) {
    add("top-property", 5);
  }

  if (/(収入|入金|家賃収入|賃料収入)/.test(q) && !/(支出|経費)/.test(q)) {
    add("income", 5);
  }
  if (/(支出|経費|コスト|修繕|管理費)/.test(q) && !/(収入|家賃収入)/.test(q)) {
    add("expense", 5);
  }

  if (/(収支|黒字|赤字|手残り|手元に残)/.test(q)) add("balance", 4);
  if (/分析/.test(q) || (/今月/.test(q) && /(分析|診断|チェック)/.test(q))) {
    add("monthly-analysis", 5);
  }
  if (/今月/.test(q) && /(教え|どう|状況|見て|確認)/.test(q)) {
    add("balance", 2);
    add("monthly-analysis", 2);
  }

  if (/(比較|一覧|それぞれ|すべて|全て|各物件)/.test(q) && /物件/.test(q)) {
    add("property-comparison", 6);
  } else if (/物件/.test(q) && /(収益|儲|利回|パフォーマンス|家賃)/.test(q)) {
    add("property-comparison", 4);
  }

  if (/(家賃|賃料|月額)/.test(q) && !/(収入合計|収支)/.test(q)) add("rent", 3);

  if (/確定申告|年間集計|年間の|減価償却|固定資産税/.test(q)) add("tax", 6);

  let best: QuestionIntent | null = null;
  let bestScore = 0;
  for (const [intent, score] of scores) {
    if (score > bestScore) {
      bestScore = score;
      best = intent;
    }
  }
  return best;
}

//物件の収益性を比較するためのデータを取得
function propertyRows(ctx: AdvisorContext) {
  const { properties, propertyMonthTotals } = ctx;
  return properties.map((p) => {
    const totals = propertyMonthTotals.get(p.name);
    const income = totals?.income ?? 0;
    const expense = totals?.expense ?? 0;
    const balance = totals?.balance ?? income - expense;
    return {
      name: p.name,
      monthlyRent: p.monthlyRent,
      income,
      expense,
      balance,
    };
  });
}

//月次収支分析の回答
function answerMonthlyAnalysis(ctx: AdvisorContext): string {
  const { summary } = ctx;
  const delta =
    summary.balanceDeltaPct === null
      ? "前月の収支データがないため、前月比は算出できません。"
      : `前月比は${summary.balanceDeltaPct >= 0 ? "+" : ""}${summary.balanceDeltaPct}%です。`;

  let tone: string;
  if (summary.balance >= 0) {
    tone =
      summary.balanceDeltaPct !== null && summary.balanceDeltaPct < 0
        ? "黒字ですが前月より収支は悪化しています。支出の内訳を確認することをおすすめします。"
        : "収支はプラス圏です。このペースを維持しつつ、修繕積立の確保も検討しましょう。";
  } else {
    tone =
      "今月は支出が収入を上回っています。一時的な支出かどうかを確認し、必要なら来月の見直しを検討してください。";
  }

  return [
    `【今月の収支分析】`,
    `収入: ${formatYen(summary.incomeTotal)}`,
    `支出: ${formatYen(summary.expenseTotal)}`,
    `収支: ${formatYen(summary.balance)}`,
    delta,
    tone,
  ].join("\n");
}

//収支の回答
function answerBalance(ctx: AdvisorContext): string {
  const { summary } = ctx;
  const delta =
    summary.balanceDeltaPct === null
      ? ""
      : `前月比は${summary.balanceDeltaPct >= 0 ? "+" : ""}${summary.balanceDeltaPct}%です。`;

  const status = summary.balance >= 0 ? "今月は黒字です。" : "今月は支出が収入を上回っています。";

  return [
    `今月の収支は${formatYen(summary.balance)}です（収入 ${formatYen(summary.incomeTotal)}、支出 ${formatYen(summary.expenseTotal)}）。`,
    delta,
    status,
  ]
    .filter(Boolean)
    .join("\n");
}

//収入の回答
function answerIncome(ctx: AdvisorContext): string {
  const { summary } = ctx;
  const props = propertyRows(ctx).filter((r) => r.income > 0);
  if (props.length === 0) {
    return `今月の収入合計は${formatYen(summary.incomeTotal)}です。物件ごとの入金はまだ記録されていないようです。「収入」ページで登録できます。`;
  }
  const top = [...props].sort((a, b) => b.income - a.income)[0];
  return [
    `今月の収入合計は${formatYen(summary.incomeTotal)}です。`,
    `内訳の中心は「${top.name}」（${formatYen(top.income)}）です。`,
  ].join("\n");
}

//支出の回答
function answerExpense(ctx: AdvisorContext): string {
  return `今月の支出合計は${formatYen(ctx.summary.expenseTotal)}です。カテゴリ別の内訳は「支出」ページで確認できます。収入${formatYen(ctx.summary.incomeTotal)}に対する支出比率は${
    ctx.summary.incomeTotal > 0
      ? `${Math.round((ctx.summary.expenseTotal / ctx.summary.incomeTotal) * 1000) / 10}%`
      : "（収入が0のため算出不可）"
  }です。`;
}

//物件の収益性を比較する
function answerPropertyComparison(ctx: AdvisorContext): string {
  const { properties } = ctx;

  if (properties.length === 0) {
    return "物件が登録されていません。物件ページから追加すると、収益性の比較ができます。";
  }

  const rows = propertyRows(ctx);
  const topByBalance = [...rows].sort((a, b) => b.balance - a.balance)[0];
  rows.sort((a, b) => comparePropertyNames(a.name, b.name));

  const lines = rows.map(
    (r, i) =>
      `${i + 1}. ${r.name} — 今月収支 ${formatYen(r.balance)}（収入 ${formatYen(r.income)} / 支出 ${formatYen(r.expense)}、想定家賃 ${formatYen(r.monthlyRent)}/月）`,
  );

  const rentTop = [...properties].sort((a, b) => b.monthlyRent - a.monthlyRent)[0];

  return [
    "【物件の収益性（今月）】",
    ...lines,
    "",
    topByBalance
      ? `今月の収支ベースでは「${topByBalance.name}」が最も好調です（${formatYen(topByBalance.balance)}）。`
      : "",
    rentTop
      ? `想定家賃が最も高いのは「${rentTop.name}」（${formatYen(rentTop.monthlyRent)}/月）です。`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

//最良収益の物件を回答する
function answerTopProperty(ctx: AdvisorContext): string {
  const { properties } = ctx;
  if (properties.length === 0) {
    return "物件が登録されていないため、比較できません。物件ページから追加してください。";
  }

  const rows = propertyRows(ctx);
  const top = [...rows].sort((a, b) => b.balance - a.balance)[0];
  if (!top) {
    return "今月の物件別データがまだありません。収入・支出を記録すると比較できます。";
  }

  const tied = rows.filter((r) => r.balance === top.balance);
  if (tied.length > 1) {
    const names = tied.map((r) => r.name).join("」「");
    return `今月いちばん収支が良い物件は「${names}」です（いずれも収支 ${formatYen(top.balance)}）。`;
  }

  return `今月いちばん収益（収支）が高い物件は「${top.name}」です。収支は${formatYen(top.balance)}（収入 ${formatYen(top.income)}、支出 ${formatYen(top.expense)}、想定家賃 ${formatYen(top.monthlyRent)}/月）です。`;
}

//最悪収益の物件を回答する
function answerWorstProperty(ctx: AdvisorContext): string {
  const { properties } = ctx;
  if (properties.length === 0) {
    return "物件が登録されていないため、比較できません。物件ページから追加してください。";
  }

  const rows = propertyRows(ctx);
  const worst = [...rows].sort((a, b) => a.balance - b.balance)[0];
  if (!worst) {
    return "今月の物件別データがまだありません。";
  }

  return `今月いちばん収支が厳しい物件は「${worst.name}」です。収支は${formatYen(worst.balance)}（収入 ${formatYen(worst.income)}、支出 ${formatYen(worst.expense)}）。支出の内容を確認すると改善のヒントになることがあります。`;
}

//想定家賃の回答
function answerRent(ctx: AdvisorContext): string {
  const { properties } = ctx;
  if (properties.length === 0) {
    return "物件が登録されていません。物件ページで想定家賃を設定できます。";
  }

  const sorted = [...properties].sort((a, b) => b.monthlyRent - a.monthlyRent);
  const lines = sorted.map(
    (p, i) => `${i + 1}. ${p.name} — 想定家賃 ${formatYen(p.monthlyRent)}/月`,
  );

  return [
    "登録物件の想定家賃（月額）です。",
    ...lines,
    "",
    `最も高いのは「${sorted[0].name}」（${formatYen(sorted[0].monthlyRent)}/月）です。`,
  ].join("\n");
}

//確定申告向けの年間集計の回答
function answerTax(): string {
  return "確定申告向けの年間集計は、収入・支出を月ごとに記録し続けることが第一歩です。現時点では「今月の収支を分析する」で月次の健全性を確認し、年末にレポート出力機能の追加を検討できます。";
}

//意図に応じた回答を返す
function answerFromIntent(intent: QuestionIntent, ctx: AdvisorContext): string {
  switch (intent) {
    case "news":
      return "";
    case "monthly-analysis":
      return answerMonthlyAnalysis(ctx);
    case "income":
      return answerIncome(ctx);
    case "expense":
      return answerExpense(ctx);
    case "balance":
      return answerBalance(ctx);
    case "top-property":
      return answerTopProperty(ctx);
    case "worst-property":
      return answerWorstProperty(ctx);
    case "property-comparison":
      return answerPropertyComparison(ctx);
    case "rent":
      return answerRent(ctx);
    case "tax":
      return answerTax();
    default:
      return "";
  }
}

//意図に当てはまらない質問向け。挨拶・物件・今月など一部だけ簡易応答を返す
function fallbackAnswer(question: string, ctx: AdvisorContext): string {
  const q = normalizeQuestion(question);
  if (/こんにちは|はじめまして|hello|help|使い方/.test(q)) {
    return "AIアドバイザー（ベータ）です。今月の収支・物件ごとの収益・不動産ニュースなどについて質問できます。例:「今月の収支を教えて」「一番収益の高い物件は？」";
  }

  if (/物件/.test(q)) {
    return answerPropertyComparison(ctx);
  }
  if (/今月|当月/.test(q)) {
    return answerBalance(ctx);
  }

  return `「${question.trim()}」について、登録データから直接お答えできる範囲を超えている可能性があります。収支・収入・支出・物件の収益比較・不動産ニュースなど、キーワードを入れてもう一度質問してみてください。`;
}

//AIアドバイザーの回答結果を返す
export type AdvisorAnswerResult = {
  answer: string;
  newsItems?: RealEstateNewsItem[];
};

//週間ニュース系を回答する
async function answerWeeklyNews(): Promise<AdvisorAnswerResult> {
  const payload = await fetchWeeklyRealEstateNewsPayload();
  if (payload.items.length === 0) {
    return { answer: payload.intro };
  }
  //ニュースを取得したら、payloadに含まれるニュースをnewsItemsに追加して返す
  return {
    answer: payload.intro,
    newsItems: payload.items,
  };
}

//AIアドバイザーの質問内容をLLMに渡す
function resolveQuestionForLlm(question: string, quickAction?: AdvisorQuickAction): string {
  const trimmed = question.trim();
  if (quickAction === "monthly-analysis") {
    return (
      trimmed ||
      "今月の収支を分析し、良い点・懸念点・次に取るべき具体的なアクションを教えてください。"
    );
  }
  if (quickAction === "property-profit") {
    return (
      trimmed ||
      "登録物件ごとの収益性を比較し、いちばん好調な物件と改善の余地がある物件を教えてください。"
    );
  }
  return trimmed;
}

//登録済みの収支・物件データだけから文字列を組み立てる（LLM 失敗時の本体）
function ruleBasedAnswer( 
  question: string,
  ctx: AdvisorContext,
  quickAction?: AdvisorQuickAction,
): AdvisorAnswerResult {
  if (quickAction === "monthly-analysis") {
    return { answer: answerMonthlyAnalysis(ctx) };
  }
  if (quickAction === "property-profit") {
    return { answer: answerPropertyComparison(ctx) };
  }

  const intent = classifyQuestion(question);
  if (intent) {
    const answer = answerFromIntent(intent, ctx);
    if (answer) return { answer };
  }

  return { answer: fallbackAnswer(question, ctx) };
}

//API / UI から呼ばれるエントリ。上記優先順位に従い回答を返す
//AI アドバイザーの回答づくりの司令塔
//「ニュースか、AI か、簡易回答か」を決めて、画面に返す { answer, newsItems? } を作成して返す
export async function buildAdvisorAnswer(
  question: string,
  ctx: AdvisorContext,
  quickAction?: AdvisorQuickAction,
): Promise<AdvisorAnswerResult> {
  if (quickAction === "weekly-news") {
    return answerWeeklyNews();
  }

  if (!quickAction) {
    const intent = classifyQuestion(question);
    if (intent === "news") {
      return answerWeeklyNews();
    }
  }

  //質問内容をLLMに渡す
  const prompt = resolveQuestionForLlm(question, quickAction);
  //LLMに質問内容を渡して回答を生成
  const llmAnswer = await generateAdvisorLlmAnswer(prompt, ctx);
  //回答があればそれを返す。なければルールベースで回答を生成
  if (llmAnswer) {
    return { answer: llmAnswer };
  }

  const fallback = ruleBasedAnswer(question, ctx, quickAction);

  // API キー未設定と API エラーでユーザーへの説明文を分ける
  if (!isAdvisorLlmConfigured()) {
    return {
      answer: `${fallback.answer}\n\n※OpenAI連携が未設定のため簡易回答です。.env.local に OPENAI_API_KEY を追加すると、質問内容に沿ったAI回答になります。`,
    };
  }

  return {
    answer: `${fallback.answer}\n\n※AIの応答を取得できなかったため、登録データに基づく簡易回答を表示しています。`,
  };
}
