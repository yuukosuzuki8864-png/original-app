import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import type { AdvisorContext } from "@/lib/queries/advisor-context";
import { buildAdvisorContextPrompt } from "@/lib/ai/advisor-context-prompt";

const SYSTEM_PROMPT = `あなたは日本の個人向け賃貸不動産経営を支援するAIアドバイザーです。

ルール:
- ユーザーが提供する「今月データ」の数値だけを事実として使う。データにない数値や物件名を作らない。
- 質問の意図に直接答える。余計な定型文やメニュー案内は不要。
- 日本語で、簡潔かつ具体的に。必要なら箇条書き（最大5項目程度）。
- 収支・物件比較・改善アドバイスはデータに基づく。
- 一般論（確定申告・法制度・市場予測）を聞かれた場合はデータと区別し、前提を明示する。
- データが足りないときは、何が足りないかだけ述べ、推測で埋めない。`;

function getModel() {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const openai = createOpenAI({ apiKey });
  const modelId = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  return openai(modelId);
}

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

export function isAdvisorLlmConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}
