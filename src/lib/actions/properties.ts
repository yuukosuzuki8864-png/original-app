/**
 * 物件マスタの Server Actions（作成・更新・削除）。
 * 収入・支出と異なり propertyId の外部チェックは不要（レコード自体がユーザーの物件）。
 * 削除時は収入・支出一覧も revalidate する（物件名・フィルター表示が変わるため）。
 */
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/auth/session";
import { parseAmountInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { returnToFromForm, safeReturnTo } from "@/lib/return-to";

const PROPERTIES_LIST = "/properties";

export type ActionState = { error?: string };

function parsePropertyForm(formData: FormData) {
  return {
    categoryId: BigInt(String(formData.get("categoryId"))),
    structureId: BigInt(String(formData.get("structureId"))),
    name: String(formData.get("name") ?? "").trim(),
    address: String(formData.get("address") ?? "").trim(),
    monthlyRent: parseAmountInput(formData.get("monthlyRent")),
    roomCount: formData.get("roomCount") ? Number(formData.get("roomCount")) : null,
    postalCode: String(formData.get("postalCode") ?? "").trim() || null,
    area: formData.get("area") ? Number(formData.get("area")) : null,
    buildingAge: formData.get("buildingAge") ? Number(formData.get("buildingAge")) : null,
  };
}

export async function createProperty(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const userId = await getCurrentUserId();
  const data = parsePropertyForm(formData);

  if (!data.name || !data.address || Number.isNaN(data.monthlyRent)) {
    return { error: "必須項目を入力してください。" };
  }

  await prisma.property.create({
    data: { ...data, userId },
  });

  revalidatePath("/properties");
  revalidatePath("/");
  redirect(returnToFromForm(formData, PROPERTIES_LIST));
}

export async function updateProperty(
  id: bigint,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await getCurrentUserId();
  const data = parsePropertyForm(formData);

  const existing = await prisma.property.findFirst({
    where: { id, userId },
  });
  // 他ユーザーの物件 ID を update できないよう、所有確認してから書き換え
  if (!existing) {
    return { error: "物件が見つかりません。" };
  }

  await prisma.property.update({
    where: { id },
    data,
  });

  revalidatePath("/properties");
  revalidatePath("/");
  redirect(returnToFromForm(formData, PROPERTIES_LIST));
}

export async function deleteProperty(id: bigint, returnTo?: string) {
  const userId = await getCurrentUserId();
  const deleted = await prisma.property.deleteMany({ where: { id, userId } });
  // 既に消えている場合は revalidate 不要（二重削除・不正 ID を同じ UX で終了）
  if (deleted.count === 0) {
    redirect(safeReturnTo(returnTo, PROPERTIES_LIST));
  }
  revalidatePath("/properties");
  revalidatePath("/income");
  revalidatePath("/expenses");
  revalidatePath("/");
  redirect(safeReturnTo(returnTo, PROPERTIES_LIST));
}