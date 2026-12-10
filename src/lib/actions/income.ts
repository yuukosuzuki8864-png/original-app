"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/auth/session";
import { assertUserPropertyId } from "@/lib/actions/validate-property";
import { parseAmountInput, parseDateInput, parseYearMonthInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { returnToFromForm, safeReturnTo } from "@/lib/return-to";

const INCOME_LIST = "/income";

export type ActionState = { error?: string };

function parsePropertyIdFromForm(formData: FormData): bigint | null {
  const raw = String(formData.get("propertyId") ?? "").trim();
  if (!raw) {
    return null;
  }
  try {
    return BigInt(raw);
  } catch {
    return null;
  }
}

function parseIncomeForm(formData: FormData) {
  const receivedAtRaw = String(formData.get("receivedAt") ?? "");
  return {
    incomeCategoryId: BigInt(String(formData.get("incomeCategoryId"))),
    amount: parseAmountInput(formData.get("amount")),
    propertyId: parsePropertyIdFromForm(formData),
    targetMonth: parseYearMonthInput(String(formData.get("targetMonth"))),
    receivedAt: receivedAtRaw ? parseDateInput(receivedAtRaw) : new Date(NaN),
    memo: String(formData.get("memo") ?? "").trim() || null,
  };
}

function validateIncomeForm(data: ReturnType<typeof parseIncomeForm>): string | null {
  if (data.propertyId === null) {
    return "物件を選択してください。";
  }
  if (Number.isNaN(data.amount) || data.amount <= 0) {
    return "金額を入力してください。";
  }
  if (!data.targetMonth) {
    return "対象月を選択してください。";
  }
  if (Number.isNaN(data.receivedAt.getTime())) {
    return "入金日を選択してください。";
  }
  return null;
}

export async function createIncome(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const userId = await getCurrentUserId();
  const data = parseIncomeForm(formData);

  const validationError = validateIncomeForm(data);
  if (validationError) {
    return { error: validationError };
  }

  const propertyError = await assertUserPropertyId(userId, data.propertyId!);
  if (propertyError) {
    return { error: propertyError };
  }

  await prisma.income.create({
    data: {
      userId,
      incomeCategoryId: data.incomeCategoryId,
      amount: data.amount,
      propertyId: data.propertyId!,
      targetMonth: data.targetMonth!,
      receivedAt: data.receivedAt,
      memo: data.memo,
    },
  });

  revalidatePath("/income");
  revalidatePath("/");
  redirect(returnToFromForm(formData, INCOME_LIST));
}

export async function updateIncome(
  id: bigint,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await getCurrentUserId();
  const data = parseIncomeForm(formData);

  const existing = await prisma.income.findFirst({ where: { id, userId } });
  if (!existing) {
    return { error: "収入記録が見つかりません。" };
  }

  const validationError = validateIncomeForm(data);
  if (validationError) {
    return { error: validationError };
  }

  const propertyError = await assertUserPropertyId(userId, data.propertyId!);
  if (propertyError) {
    return { error: propertyError };
  }

  await prisma.income.update({
    where: { id },
    data: {
      incomeCategoryId: data.incomeCategoryId,
      amount: data.amount,
      propertyId: data.propertyId!,
      targetMonth: data.targetMonth!,
      receivedAt: data.receivedAt,
      memo: data.memo,
    },
  });

  revalidatePath("/income");
  revalidatePath("/");
  redirect(returnToFromForm(formData, INCOME_LIST));
}

export async function deleteIncome(id: bigint, returnTo?: string) {
  const userId = await getCurrentUserId();
  await prisma.income.deleteMany({ where: { id, userId } });
  revalidatePath("/income");
  revalidatePath("/");
  redirect(safeReturnTo(returnTo, INCOME_LIST));
}
