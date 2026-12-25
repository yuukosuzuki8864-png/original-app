import { AiAdvisor } from "@/components/home/ai-advisor";
import { FinanceSummary } from "@/components/home/finance-summary";
import { PropertyPreview } from "@/components/home/property-preview";
import { WelcomeSection } from "@/components/home/welcome-section";
import { PageHeader } from "@/components/layout/page-header";
import { getDashboardData } from "@/lib/queries/dashboard";
import { getPropertyMonthly } from "@/lib/queries/property-monthly-summary";

export default async function HomePage() {
  const data = await getDashboardData();

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5">
      <PageHeader
        breadcrumb="ホーム"
        title="ホーム"
        description="今日のメッセージと、物件情報・収支状況をひと目で確認できます。"
        action={{ href: "/income/new", label: "収入を追加" }}
      />
      <WelcomeSection userName={data.userName} />
      <FinanceSummary
        incomeTotal={data.summary.incomeTotal}
        expenseTotal={data.summary.expenseTotal}
        balance={data.summary.balance}
      />
      <AiAdvisor
        balance={data.summary.balance}
        balanceDeltaPct={data.summary.balanceDeltaPct}
        incomeTotal={data.summary.incomeTotal}
        expenseTotal={data.summary.expenseTotal}
      />
      <PropertyPreview properties={data.properties} />
    </div>
  );
}
