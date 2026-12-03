"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/auth/session";
import { getCurrentUserProfile } from "@/lib/queries/user";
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
    roomCount: formData.get("roomCount")
      ? Number(formData.get("roomCount"))
      : null,
    postalCode: String(formData.get("postalCode") ?? "").trim() || null,
    area: formData.get("area") ? Number(formData.get("area")) : null,
    buildingAge: formData.get("buildingAge")
      ? Number(formData.get("buildingAge"))
      : null,
  };
}

export async function createProperty(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await getCurrentUserId();
  const profile = await getCurrentUserProfile();
  const userName = profile?.profile?.userName ?? "ユーザー";
  const data = parsePropertyForm(formData);

  if (!data.name || !data.address || Number.isNaN(data.monthlyRent)) {
    return { error: "必須項目を入力してください。" };
  }

  await prisma.property.create({
    data: { ...data, userId, userName },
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
  await prisma.property.deleteMany({ where: { id, userId } });
  revalidatePath("/properties");
  revalidatePath("/");
  redirect(safeReturnTo(returnTo, PROPERTIES_LIST));
}