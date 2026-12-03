import Link from "next/link";
import { Pencil } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { formatYen } from "@/lib/format";
import { listProperties } from "@/lib/queries/properties";

export default async function PropertiesPage() {
  const properties = await listProperties();

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        breadcrumb="物件管理"
        title="物件管理"
        description="所有物件の基本情報と想定家賃を一覧で確認・管理します。"
        action={{ href: "/properties/new", label: "物件を追加" }}
      />
      <PropertyGrid properties={properties} />
    </div>
  );
}

function PropertyGrid({
  properties,
}: {
  properties: Awaited<ReturnType<typeof listProperties>>;
}) {
  if (properties.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[#dce2da] p-8 text-center text-sm text-[#7c8985]">
        物件が登録されていません。シードデータを投入するか、追加してください。
      </p>
    );
  }

  return (
    <PropertyTable properties={properties} />
  );
}

function PropertyTable({
  properties,
}: {
  properties: Awaited<ReturnType<typeof listProperties>>;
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
                <Link
                  href={`/properties/${p.id}/edit`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#426c4c] hover:underline"
                >
                  <Pencil className="h-4 w-4" />
                  編集
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}