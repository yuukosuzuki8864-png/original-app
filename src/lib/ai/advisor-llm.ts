/**
 * AI アドバイザー用の OpenAI 呼び出し（Vercel AI SDK）。
 * advisor-answers から使われ、API キー未設定・エラー時は null を返して
 * 呼び出し側がルールベース回答にフォールバックする設計。
 */
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import type { AdvisorContext } from "@/lib/queries/advisor-context";
import { buildAdvisorContextPrompt } from "@/lib/ai/advisor-context-prompt";

/** 幻覚を抑え、データ外の数値を作らないよう制約をシステムプロンプトに固定する */
const SYSTEM_PROMPT = `あなたは日本の個人向け賃貸不動産経営を支援するAIアドバイザーです。

ルール:
- ユーザーが提供する「今月データ」の数値だけを事実として使う。データにない数値や物件名を作らない。
- 質問の意図に直接答える。余計な定型文やメニュー案内は不要。
- 日本語で、簡潔かつ具体的に。必要なら箇条書き（最大5項目程度）。
- 収支・物件比較・改善アドバイスはデータに基づく。
- 一般論（確定申告・法制度・市場予測）を聞かれた場合はデータと区別し、前提を明示する。
- データが足りないときは、何が足りないかだけ述べ、推測で埋めない。
- 計算式は LaTeX や \( \) を使わず、「収支 ÷ 収入 × 100 ≒ 14.3%」のように普通の文章で書く。`;

/** キーが無いときはモデルを作らない（本番で未設定でもアプリ全体は動く） */
function getModel() {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const openai = createOpenAI({ apiKey });
  const modelId = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  return openai(modelId);
}

/**
 * 登録済み収支コンテキスト + ユーザー質問で 1 回答を生成する。
 * 失敗・空文字は null（UI 側でルール回答やエラー文言へ切り替え）。
 * 成功した場合は回答を返す。
 */
export async function generateAdvisorLlmAnswer(
  question: string,
  ctx: AdvisorContext,
): Promise<string | null> {
  const model = getModel();
  if (!model) return null;

  const userPrompt = [
    buildAdvisorContextPrompt(ctx),
    "",
    "【ユーザーの質問】",
    question.trim(),
  ].join("\n");


  try {
    const { text } = await generateText({
      model,
      system: SYSTEM_PROMPT,
      prompt: userPrompt,
      // 低め: 収支アドバイスは創造性より一貫性。トークン上限で長文・コストを抑える
      temperature: 0.35,
      maxOutputTokens: 800,
    });

    const trimmed = text.trim();
    return trimmed || null;
  } catch (err) {
    console.error("[advisor-llm]", err);
    return null;
  }
}

/** 設定画面やフォールバック分岐で「LLM を試すか」を判定するための公開フラグ */
export function isAdvisorLlmConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}