import Link from "next/link";
import { Plus } from "lucide-react";
import { formatYen } from "@/lib/format";

type PropertyCard = {
  id: bigint;
  name: string;
  address: string;
  monthlyRent: number;
  category: { name: string };
};

export function PropertyPreview({ properties }: { properties: PropertyCard[] }) {
  return (
    <section className="rounded-xl border border-[#dce2da] bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-medium lg:text-xl">物件情報</h2>
        <Link
          href="/properties"
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#dce2da] px-3.5 text-sm font-medium text-[#426c4c]"
        >
          <Plus className="h-[18px] w-[18px]" />
          すべて表示
        </Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {properties.map((p) => (
          <Link
            key={String(p.id)}
            href={`/properties/${p.id}/edit`}
            className="block rounded-xl border border-[#dce2da] p-4 transition-colors hover:border-[#65966a]/50 hover:bg-[#f9fcf7]"
          >
            <span className="inline-block rounded-full bg-[#dcecd6] px-2.5 py-1 text-[13px] font-medium text-[#426c4c]">
              {p.category.name}
            </span>
            <h3 className="mt-2 text-lg font-bold">{p.name}</h3>
            <p className="text-sm font-extralight text-[#354a43]">{p.address}</p>
            <p className="mt-2 text-xl font-bold">{formatYen(p.monthlyRent)}/月</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
