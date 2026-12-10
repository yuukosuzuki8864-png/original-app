export type PropertyTransactionCounts = {
  incomes: number;
  payments: number;
};

export function propertyDeleteConfirmMessage(
  propertyName: string,
  counts: PropertyTransactionCounts,
): string {
  const lines = [`「${propertyName}」を本当に削除してよろしいですか？`];

  if (counts.incomes > 0 || counts.payments > 0) {
    const parts: string[] = [];
    if (counts.incomes > 0) {
      parts.push(`収入 ${counts.incomes} 件`);
    }
    if (counts.payments > 0) {
      parts.push(`支出 ${counts.payments} 件`);
    }
    lines.push(`この物件に紐づく${parts.join("・")}もまとめて削除されます。`);
  }

  lines.push("この操作は取り消せません。");
  return lines.join("\n");
}
