import { formatYen } from "@/lib/format";

type Props = {
  incomeTotal: number;
  expenseTotal: number;
  balance: number;
};

export function FinanceSummary({ incomeTotal, expenseTotal, balance }: Props) {
  const items = [
    { label: "今月の収入", value: incomeTotal },
    { label: "今月の支出", value: expenseTotal },
    { label: "今月の収支", value: balance },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
      {items.map((item, idx) => (
        <SummaryCard
          key={item.label}
          label={item.label}
          value={formatYen(item.value)}
          className={idx === 2 ? "col-span-2 lg:col-span-1" : ""}
        />
      ))}
    </section>
  );
}

function SummaryCard({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-[#dce2da] bg-white p-4 ${className}`}
    >
      <p className="text-sm font-medium text-[#354a43]">{label}</p>
      <p className="mt-1 text-2xl font-bold lg:text-[28px]">{value}</p>
    </div>
  );
}