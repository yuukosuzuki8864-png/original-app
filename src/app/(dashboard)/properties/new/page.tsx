import { PropertyForm } from "@/components/forms/property-form";
import { PageHeader } from "@/components/layout/page-header";
import { createProperty } from "@/lib/actions/properties";
import { listCategories, listStructures } from "@/lib/queries/lookups";
import { safeReturnTo } from "@/lib/return-to";

type Props = { searchParams: Promise<{ returnTo?: string }> };

export default async function NewPropertyPage({ searchParams }: Props) {
  const query = await searchParams;
  const returnTo = safeReturnTo(query.returnTo, "/properties");
  const [categories, structures] = await Promise.all([
    listCategories(),
    listStructures(),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        breadcrumb="物件管理 / 新規登録"
        title="物件新規登録"
        description="新しい物件の基本情報を登録します。"
      />
      <PropertyForm
        action={createProperty}
        categories={categories}
        structures={structures}
        cancelHref={returnTo}
        returnTo={returnTo}
        submitLabel="登録"
      />
    </div>
  );
}