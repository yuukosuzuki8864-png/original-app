import { TransactionRowActions } from "@/components/transactions/transaction-row-actions";
import { deleteProperty } from "@/lib/actions/properties";
import { formatYen } from "@/lib/format";
import { propertyDeleteConfirmMessage } from "@/lib/property-delete-confirm";
import { listProperties } from "@/lib/queries/properties";
import { editHrefWithReturn } from "@/lib/return-to";

type PropertyListProps = {
  properties: Awaited<ReturnType<typeof listProperties>>;
  returnTo: string;
};

export function PropertyList({ properties, returnTo }: PropertyListProps) {
  return (
    <>
      <ul className="space-y-3 md:hidden">
        {properties.map((p) => (
          <li
            key={String(p.id)}
            className="space-y-2 rounded-xl border border-[#dce2da] bg-white p-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 font-semibold leading-snug">{p.name}</p>
              <p className="shrink-0 text-base font-bold text-[#426c4c]">
                {formatYen(p.monthlyRent)}
                <span className="text-xs font-medium text-[#7c8985]">/月</span>
              </p>
            </div>
            <p className="text-xs text-[#7c8985]">
              {p.category.name} · {p.structure.name}
              {p.roomCount != null ? ` · ${p.roomCount}室` : ""}
            </p>
            <p className="text-xs leading-relaxed text-[#65756a]">{p.address}</p>
            <TransactionRowActions
              editHref={editHrefWithReturn(`/properties/${p.id}/edit`, returnTo)}
              deleteAction={deleteProperty.bind(null, p.id, returnTo)}
              deleteConfirmMessage={propertyDeleteConfirmMessage(p.name, p._count)}
            />
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-xl border border-[#dce2da] bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f1f7ee] text-xs text-[#426c4c] lg:text-sm">
            <tr>
              <th className="px-3 py-2.5 font-medium">物件名</th>
              <th className="px-3 py-2.5 font-medium">種別・構造</th>
              <th className="hidden px-3 py-2.5 font-medium lg:table-cell">住所</th>
              <th className="px-3 py-2.5 font-medium">想定家賃</th>
              <th className="hidden px-3 py-2.5 font-medium lg:table-cell">部屋数</th>
              <th className="px-3 py-2.5 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {properties.map((p) => (
              <tr key={String(p.id)} className="border-t border-[#eceeed]">
                <td className="max-w-[10rem] truncate px-3 py-2.5 font-semibold lg:max-w-none">
                  {p.name}
                </td>
                <td className="px-3 py-2.5 text-[#65756a]">
                  <span className="text-[#354a43]">{p.category.name}</span>
                  <span className="text-[#7c8985]"> / {p.structure.name}</span>
                </td>
                <td
                  className="hidden max-w-[14rem] truncate px-3 py-2.5 lg:table-cell"
                  title={p.address}
                >
                  {p.address}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 font-medium">
                  {formatYen(p.monthlyRent)}
                </td>
                <td className="hidden px-3 py-2.5 lg:table-cell">{p.roomCount ?? "—"}</td>
                <td className="px-3 py-2.5">
                  <TransactionRowActions
                    editHref={editHrefWithReturn(`/properties/${p.id}/edit`, returnTo)}
                    deleteAction={deleteProperty.bind(null, p.id, returnTo)}
                    deleteConfirmMessage={propertyDeleteConfirmMessage(p.name, p._count)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
