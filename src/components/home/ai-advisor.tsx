"use client";

import { useState } from "react";
import { formatYen } from "@/lib/format";

type AiAdvisorProps = {
  balance: number;
  balanceDeltaPct: number | null;
  incomeTotal: number;
  expenseTotal: number;
};

export function AiAdvisor({
  balance,
  balanceDeltaPct,
  incomeTotal,
  expenseTotal,
}: AiAdvisorProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleAsk() {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer(null);
    try {
      const res = await fetch("/api/ai/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = (await res.json()) as { answer?: string };
      setAnswer(data.answer ?? "回答を取得できませんでした。");
    } finally {
      setLoading(false);
    }
  }

  const deltaLabel =
    balanceDeltaPct === null
      ? "前月データなし"
      : `前月比 ${balanceDeltaPct >= 0 ? "+" : ""}${balanceDeltaPct}% ${balanceDeltaPct >= 0 ? "↑" : "↓"}`;

  return (
    <section className="rounded-xl border border-[#d6e4d2] bg-white p-4 lg:p-6">
      <AdvisorHeader onRefresh={() => setAnswer(null)} />
      <AdvisorAnalysis balance={balance} deltaLabel={deltaLabel} />
      <div className="mt-4 space-y-2">
        <p className="text-base font-medium">AIに質問する</p>
        <div className="flex flex-col gap-3 lg:flex-row">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="例えば…「今月の収支を教えて」「一番収益の高い物件は？」"
            className="h-10 flex-1 rounded-full border border-[#dce2da] px-4 text-sm outline-none focus:border-[#65966a]"
          />
          <button
            type="button"
            onClick={handleAsk}
            disabled={loading}
            className="h-10 rounded-full bg-[#65966b] px-6 text-sm font-medium text-white disabled:opacity-60"
          >
            {loading ? "送信中…" : "送信 →"}
          </button>
        </div>
        {answer ? (
          <p className="rounded-lg bg-[#f1f7ee] p-3 text-sm leading-relaxed text-[#354a43]">
            {answer}
          </p>
        ) : null}
      </div>
      <div className="mt-5 hidden text-xs text-[#65756a] lg:block">
        収入 {formatYen(incomeTotal)} / 支出 {formatYen(expenseTotal)}
      </div>
      <RecommendedActions />
    </section>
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
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-medium">AIアドバイザー</h2>
            <span className="rounded-xl bg-[#dcecd6] px-2.5 py-0.5 text-[11px] font-medium text-[#426c4c]">
              β ベータ版
            </span>
          </div>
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
}: {
  balance: number;
  deltaLabel: string;
}) {
  return (
    <div className="mt-4 grid gap-3 lg:grid-cols-[1.4fr_0.7fr_1fr]">
      <AdvisorMessage />
      <div className="rounded-xl bg-[#f1f7ee] p-3.5">
        <p className="text-sm font-medium">今月の収支サマリー</p>
        <p className="mt-1 text-2xl font-bold text-[#426c4c]">{formatYen(balance)}</p>
        <p className="mt-2 text-sm font-medium text-[#426c4c]">{deltaLabel}</p>
      </div>
      <div className="rounded-xl bg-[#f1f7ee] p-3">
        <p className="text-sm font-medium text-[#426c4c]">アドバイス</p>
        <p className="mt-1 text-[13px] leading-relaxed text-[#354a43]">
          今月は家賃収入が安定しています。修繕費の積立も検討し、毎月一定額を確保することをおすすめします。
        </p>
        <p className="mt-2 text-right text-xs font-medium text-[#426c4c]">詳しく見る ›</p>
      </div>
    </div>
  );
}

function AdvisorMessage() {
  return (
    <div className="flex gap-3 rounded-xl bg-[#f1f7ee] p-2 lg:items-center">
      <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-lg bg-[#65966a]/20 text-3xl lg:h-[110px] lg:w-[110px]">
        🤖
      </div>
      <div className="rounded-xl bg-white p-3">
        <p className="font-medium">今月の収支は順調です！</p>
        <p className="mt-1 text-sm text-[#65756a]">
          このまま安定した運営を続けられそうです。
        </p>
      </div>
    </div>
  );
}

function RecommendedActions() {
  const actions = [
    { no: "01", title: "今月の収支を分析する", desc: "詳細な分析とアドバイスを表示" },
    { no: "02", title: "物件の収益性を確認する", desc: "各物件の収益を比較できます" },
    { no: "03", title: "確定申告の準備をする", desc: "年間の収支をまとめます" },
  ];

  return (
    <div className="mt-6 space-y-2">
      <p className="font-medium">おすすめのアクション</p>
      <div className="grid gap-2 lg:grid-cols-3">
        {actions.map((a) => (
          <div
            key={a.no}
            className="flex items-center gap-3 rounded-[10px] border border-[#dce2da] bg-white px-3.5 py-2"
          >
            <span className="flex h-[30px] w-[30px] items-center justify-center rounded-lg bg-[#f1f7ee] text-xs font-medium text-[#426c4c]">
              {a.no}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium">{a.title}</p>
              <p className="text-[11px] text-[#65756a]">{a.desc}</p>
            </div>
            <span className="text-[#426c4c]">›</span>
          </div>
        ))}
      </div>
    </div>
  );
}