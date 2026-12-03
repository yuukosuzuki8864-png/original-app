import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { PropertiesToolbar } from "@/components/properties/properties-toolbar";
import { TransactionRowActions } from "@/components/transactions/transaction-row-actions";
import type { PropertyTypeFilter } from "@/lib/constants";
import { deleteProperty } from "@/lib/actions/properties";
import { formatYen } from "@/lib/format";
import {
  filterPropertiesByType,
  normalizePropertyTypeFilter,
} from "@/lib/income-view";
import { listProperties } from "@/lib/queries/properties";
import {
  buildReturnToPath,
  editHrefWithReturn,
  newHrefWithReturn,
} from "@/lib/return-to";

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

  return <PropertyTable properties={properties} returnTo={returnTo} />;
}

function PropertyTable({
  properties,
  returnTo,
}: {
  properties: Awaited<ReturnType<typeof listProperties>>;
  returnTo: string;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#dce2da] bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-[#f1f7ee] text-[#426c4c]">
          <tr>
            <th className="px-4 py-3 font-medium">物件名</th>
            <th className="px-4 py-3 font-medium">種別</th>
            <th className="px-4 py-3 font-medium">構造</th>
            <th className="px-4 py-3 font-medium">住所</th>
            <th className="px-4 py-3 font-medium">月収</th>
            <th className="hidden px-4 py-3 font-medium md:table-cell">部屋数</th>
            <th className="px-4 py-3 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          {properties.map((p) => (
            <tr key={String(p.id)} className="border-t border-[#eceeed]">
              <td className="px-4 py-3 font-semibold">{p.name}</td>
              <td className="px-4 py-3">{p.category.name}</td>
              <td className="px-4 py-3">{p.structure.name}</td>
              <td className="px-4 py-3">{p.address}</td>
              <td className="px-4 py-3 font-medium">{formatYen(p.monthlyRent)}</td>
              <td className="hidden px-4 py-3 md:table-cell">{p.roomCount ?? "—"}</td>
              <td className="px-4 py-3">
                <TransactionRowActions
                  editHref={editHrefWithReturn(`/properties/${p.id}/edit`, returnTo)}
                  deleteAction={deleteProperty.bind(null, p.id, returnTo)}
                  deleteConfirmMessage={`「${p.name}」を本当に削除してよろしいですか？\nこの操作は取り消せません。`}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}