import { notFound } from "next/navigation";
import { PropertyForm } from "@/components/forms/property-form";
import { PageHeader } from "@/components/layout/page-header";
import { deleteProperty, updateProperty } from "@/lib/actions/properties";
import { listCategories, listStructures } from "@/lib/queries/lookups";
import { getPropertyById } from "@/lib/queries/properties";

type Props = { params: Promise<{ id: string }> };

export default async function EditPropertyPage({ params }: Props) {
  const { id } = await params;
  const propertyId = BigInt(id);
  const [property, categories, structures] = await Promise.all([
    getPropertyById(propertyId),
    listCategories(),
    listStructures(),
  ]);

  if (!property) {
    notFound();
  }

  const update = updateProperty.bind(null, propertyId);
  const remove = deleteProperty.bind(null, propertyId);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        breadcrumb="物件管理 / 編集"
        title="物件編集・削除"
        description={`${property.name} の情報を更新または削除できます。`}
      />
      <PropertyForm
        action={update}
        categories={categories}
        structures={structures}
        cancelHref="/properties"
        submitLabel="保存"
        deleteFormAction={remove}
        currentStructure={property.structure}
        defaultValues={{
          categoryId: property.categoryId,
          structureId: property.structureId,
          name: property.name,
          address: property.address,
          monthlyRent: property.monthlyRent,
          roomCount: property.roomCount,
          postalCode: property.postalCode,
          area: property.area,
          buildingAge: property.buildingAge,
        }}
      />
    </div>
  );
}