const yenFormatter = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
  maximumFractionDigits: 0,
});

export function formatYen(amount: number): string {
  return yenFormatter.format(amount);
}

export function formatJapaneseDate(date: Date): string {
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"] as const;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const w = weekdays[date.getDay()];
  return `${y}.${m}.${d}（${w}）`;
}

/** DB の「対象月」（DATE・月初 UTC）を JST でもずれないよう UTC で表示 */
export function formatYearMonth(date: Date): string {
  return `${date.getUTCFullYear()}年${date.getUTCMonth() + 1}月`;
}

//1か月の集計データの範囲（1日～月末）
export function monthRange(base = new Date()) {
  const y = base.getFullYear();
  const m = base.getMonth();
  const start = new Date(Date.UTC(y, m, 1));
  const end = new Date(Date.UTC(y, m + 1, 0));
  return { start, end };
}

/** Postgres `DATE` フィールド用（UTC 日付として扱う） */
export function toDateInputValue(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDateInput(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(NaN);
  }
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** `<input type="month">` 用（YYYY-MM） */
export function toMonthInputValue(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

/** 画面の月選択の既定値（ローカル暦の月初を UTC DATE として扱う） */
export function currentTargetMonth(base = new Date()): Date {
  const y = base.getFullYear();
  const m = base.getMonth();
  return new Date(Date.UTC(y, m, 1));
}

export function targetMonthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function parseMonthSearchParam(value: string | undefined): Date {
  const parsed = value ? parseYearMonthInput(value) : null;
  return parsed ?? currentTargetMonth();
}

export function addMonthsToTargetMonth(month: Date, delta: number): Date {
  const y = month.getUTCFullYear();
  const m = month.getUTCMonth();
  return new Date(Date.UTC(y, m + delta, 1));
}

export function isCurrentTargetMonth(month: Date, base = new Date()): boolean {
  const cur = currentTargetMonth(base);
  return (
    month.getUTCFullYear() === cur.getUTCFullYear() && month.getUTCMonth() === cur.getUTCMonth()
  );
}

export function formatYearMonthSpaced(date: Date): string {
  return `${date.getUTCFullYear()}年 ${date.getUTCMonth() + 1}月`;
}

export function parseYearMonthInput(value: string): Date | null {
  if (!/^\d{4}-\d{2}$/.test(value)) {
    return null;
  }
  const [y, m] = value.split("-").map(Number);
  if (!y || !m) {
    return null;
  }
  return new Date(Date.UTC(y, m - 1, 1));
}

export function parseAmountInput(value: FormDataEntryValue | null): number {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (!digits) return NaN;
  return Number(digits);
}
