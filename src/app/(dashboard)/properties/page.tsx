import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { PropertyList } from "@/components/properties/property-list";
import { PropertiesToolbar } from "@/components/properties/properties-toolbar";
import type { PropertyTypeFilter } from "@/lib/constants";
import {
  filterPropertiesByType,
  normalizePropertyTypeFilter,
} from "@/lib/income-view";
import { listProperties } from "@/lib/queries/properties";
import { buildReturnToPath, newHrefWithReturn } from "@/lib/return-to";

type PropertiesPageProps = {
  searchParams: Promise<{ type?: string }>;
};

export default async function PropertiesPage({
  searchParams,
}: PropertiesPageProps) {
  const params = await searchParams;
  const typeFilter = normalizePropertyTypeFilter(params.type);
  const properties = await listProperties();
  const filtered = filterPropertiesByType(properties, typeFilter);
  const returnTo = buildReturnToPath("/properties", { type: params.type });

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        breadcrumb="物件管理"
        title="物件管理"
        description="所有物件の基本情報と想定家賃を一覧で確認・管理します。"
        action={{
          href: newHrefWithReturn("/properties/new", returnTo),
          label: "物件を追加",
        }}
      />
      <Suspense
        fallback={
          <div className="h-10 animate-pulse rounded-lg bg-[#eceeed]" />
        }
      >
        <PropertiesToolbar typeFilter={typeFilter} />
      </Suspense>
      <PropertyGrid
        properties={filtered}
        totalCount={properties.length}
        typeFilter={typeFilter}
        returnTo={returnTo}
      />
    </div>
  );
}

function PropertyGrid({
  properties,
  totalCount,
  typeFilter,
  returnTo,
}: {
  properties: Awaited<ReturnType<typeof listProperties>>;
  totalCount: number;
  typeFilter: PropertyTypeFilter;
  returnTo: string;
}) {
  if (totalCount === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[#dce2da] p-8 text-center text-sm text-[#7c8985]">
        物件が登録されていません。シードデータを投入するか、追加してください。
      </p>
    );
  }

  if (properties.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[#dce2da] bg-white p-8 text-center text-sm text-[#7c8985]">
        「{typeFilter}」に該当する物件がありません。種別を変えるか、物件を追加してください。
      </p>
    );
  }

  return <PropertyList properties={properties} returnTo={returnTo} />;
}