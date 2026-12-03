"use client";

import { useCallback, useState } from "react";
import { formatYen } from "@/lib/format";

type AiAdvisorProps = {
  balance: number;
  balanceDeltaPct: number | null;
  incomeTotal: number;
  expenseTotal: number;
};

type QuickActionId = "monthly-analysis" | "property-profit" | "weekly-news";

const QUICK_ACTIONS: {
  id: QuickActionId;
  no: string;
  title: string;
  desc: string;
  question: string;
}[] = [
  {
    id: "monthly-analysis",
    no: "01",
    title: "今月の収支を分析する",
    desc: "詳細な分析とアドバイスを表示",
    question: "今月の収支を分析して",
  },
  {
    id: "property-profit",
    no: "02",
    title: "物件の収益性を確認する",
    desc: "各物件の収益を比較できます",
    question: "物件の収益性を教えて",
  },
  {
    id: "weekly-news",
    no: "03",
    title: "今週の不動産関連ニュース",
    desc: "最新の不動産トピックを表示",
    question: "今週の不動産関連ニュースを教えて",
  },
];

export function AiAdvisor({
  balance,
  balanceDeltaPct,
  incomeTotal,
  expenseTotal,
}: AiAdvisorProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [newsItems, setNewsItems] = useState<{ title: string; url: string }[] | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [activeQuickAction, setActiveQuickAction] = useState<QuickActionId | null>(
    null,
  );

  const ask = useCallback(
    async (opts: { question?: string; quickAction?: QuickActionId }) => {
      const q = opts.question?.trim() ?? "";
      if (!opts.quickAction && !q) return;

      setLoading(true);
      setAnswer(null);
      setNewsItems(null);
      if (opts.quickAction) {
        setActiveQuickAction(opts.quickAction);
      } else {
        setActiveQuickAction(null);
        setQuestion("");
      }

      try {
        const res = await fetch("/api/ai/advisor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: q || undefined,
            quickAction: opts.quickAction,
          }),
        });
        const data = (await res.json()) as {
          answer?: string;
          newsItems?: { title: string; url: string }[];
        };
        setAnswer(data.answer ?? "回答を取得できませんでした。");
        setNewsItems(data.newsItems ?? null);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  async function handleAsk() {
    await ask({ question });
  }

  function handleRefresh() {
    setAnswer(null);
    setNewsItems(null);
    setActiveQuickAction(null);
  }

  const deltaLabel =
    balanceDeltaPct === null
      ? "前月データなし"
      : `前月比 ${balanceDeltaPct >= 0 ? "+" : ""}${balanceDeltaPct}% ${balanceDeltaPct >= 0 ? "↑" : "↓"}`;

  const headline =
    balance >= 0
      ? balanceDeltaPct !== null && balanceDeltaPct < 0
        ? "今月は黒字ですが、前月より収支は軟化しています"
        : "今月の収支は順調です！"
      : "今月は支出が収入を上回っています";

  const subline =
    balance >= 0
      ? "このまま安定した運営を続けられそうです。"
      : "支出の内訳を確認し、来月の見直しを検討しましょう。";

  return (
    <section className="rounded-xl border border-[#d6e4d2] bg-white p-4 lg:p-6">
      <AdvisorHeader onRefresh={handleRefresh} />
      <AdvisorAnalysis
        balance={balance}
        deltaLabel={deltaLabel}
        headline={headline}
        subline={subline}
        advice={
          balance >= 0
            ? "今月は家賃収入が安定しています。修繕費の積立も検討し、毎月一定額を確保することをおすすめします。"
            : "支出が増えている場合は修繕・税金の時期要因か確認し、恒常的なコストなら賃料見直しやコスト削減を検討してください。"
        }
      />
      <div className="mt-4 space-y-2">
        <p className="text-base font-medium">AIに質問する</p>
        <div className="flex flex-col gap-3 lg:flex-row">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void handleAsk();
              }
            }}
            placeholder="例えば…「今月の収支を教えて」「一番収益の高い物件は？」"
            className="h-10 flex-1 rounded-full border border-[#dce2da] px-4 text-sm outline-none focus:border-[#65966a]"
          />
          <button
            type="button"
            onClick={() => void handleAsk()}
            disabled={loading}
            className="h-10 rounded-full bg-[#65966b] px-6 text-sm font-medium text-white disabled:opacity-60"
          >
            {loading ? "送信中…" : "送信 →"}
          </button>
        </div>
        {answer ? (
          <AdvisorAnswerBox answer={answer} newsItems={newsItems} />
        ) : null}
      </div>
      <div className="mt-5 hidden text-xs text-[#65756a] lg:block">
        収入 {formatYen(incomeTotal)} / 支出 {formatYen(expenseTotal)}
      </div>
      <QuickQuestions
        loading={loading}
        activeId={activeQuickAction}
        onSelect={(action) => void ask({ quickAction: action.id, question: action.question })}
      />
    </section>
  );
}

function AdvisorAnswerBox({
  answer,
  newsItems,
}: {
  answer: string;
  newsItems: { title: string; url: string }[] | null;
}) {
  if (newsItems?.length) {
    return (
      <div className="rounded-lg bg-[#f1f7ee] p-3 text-sm leading-relaxed text-[#354a43]">
        <p className="font-medium">{answer}</p>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          {newsItems.map((item) => (
            <li key={item.url}>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#426c4c] underline decoration-[#65966a]/40 underline-offset-2 hover:decoration-[#65966a]"
              >
                {item.title}
              </a>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-xs text-[#65756a]">
          ※見出しをクリックすると記事ページを開きます。
        </p>
      </div>
    );
  }

  return (
    <p className="whitespace-pre-wrap rounded-lg bg-[#f1f7ee] p-3 text-sm leading-relaxed text-[#354a43]">
      {answer}
    </p>
  );
}

function AdvisorHeader({ onRefresh }: { onRefresh: () => void }) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-[#f1f7ee] text-2xl text-[#426c4c]">
          ✧
        </span>
        <div>
          <h2 className="text-lg font-medium">AIアドバイザー</h2>
          <p className="text-xs text-[#65756a]">あなたの不動産経営を、AIがサポートします</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRefresh}
        className="h-9 rounded-full border border-[#dce2da] bg-white px-5 text-sm font-medium text-[#426c4c]"
      >
        ↻ 最新の分析に更新
      </button>
    </div>
  );
}

function AdvisorAnalysis({
  balance,
  deltaLabel,
  headline,
  subline,
  advice,
}: {
  balance: number;
  deltaLabel: string;
  headline: string;
  subline: string;
  advice: string;
}) {
  return (
    <div className="mt-4 grid gap-3 lg:grid-cols-[1.4fr_0.7fr_1fr]">
      <AdvisorMessage headline={headline} subline={subline} />
      <div className="rounded-xl bg-[#f1f7ee] p-3.5">
        <p className="text-sm font-medium">今月の収支サマリー</p>
        <p className="mt-1 text-2xl font-bold text-[#426c4c]">{formatYen(balance)}</p>
        <p className="mt-2 text-sm font-medium text-[#426c4c]">{deltaLabel}</p>
      </div>
      <div className="rounded-xl bg-[#f1f7ee] p-3">
        <p className="text-sm font-medium text-[#426c4c]">アドバイス</p>
        <p className="mt-1 text-[13px] leading-relaxed text-[#354a43]">{advice}</p>
      </div>
    </div>
  );
}

function AdvisorMessage({ headline, subline }: { headline: string; subline: string }) {
  return (
    <div className="flex gap-3 rounded-xl bg-[#f1f7ee] p-2 lg:items-center">
      <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-lg bg-[#65966a]/20 text-3xl lg:h-[110px] lg:w-[110px]">
        🤖
      </div>
      <div className="rounded-xl bg-white p-3">
        <p className="font-medium">{headline}</p>
        <p className="mt-1 text-sm text-[#65756a]">{subline}</p>
      </div>
    </div>
  );
}

function QuickQuestions({
  loading,
  activeId,
  onSelect,
}: {
  loading: boolean;
  activeId: QuickActionId | null;
  onSelect: (action: (typeof QUICK_ACTIONS)[number]) => void;
}) {
  return (
    <div className="mt-6 space-y-2">
      <p className="font-medium">クイック質問</p>
      <div className="grid gap-2 lg:grid-cols-3">
        {QUICK_ACTIONS.map((a) => {
          const isActive = activeId === a.id && loading;
          return (
            <button
              key={a.id}
              type="button"
              disabled={loading}
              onClick={() => onSelect(a)}
              className="flex items-center gap-3 rounded-[10px] border border-[#dce2da] bg-white px-3.5 py-2 text-left transition-colors hover:border-[#65966a]/50 hover:bg-[#f9fcf7] disabled:cursor-wait disabled:opacity-70"
            >
              <span className="flex h-[30px] w-[30px] items-center justify-center rounded-lg bg-[#f1f7ee] text-xs font-medium text-[#426c4c]">
                {a.no}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">{a.title}</p>
                <p className="text-[11px] text-[#65756a]">
                  {isActive ? "回答を生成中…" : a.desc}
                </p>
              </div>
              <span className="text-[#426c4c]">›</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}