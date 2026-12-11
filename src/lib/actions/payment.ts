/**
 * 支出（支払）記録の Server Actions（作成・更新・削除）。
 * 収入 actions と同じパターン: FormData 解析 → バリデーション → 物件の所有確認 →
 * Prisma 書き込み。成功時は支出一覧とホームを revalidate して redirect する。
 */
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/auth/session";
import { assertUserPropertyId } from "@/lib/actions/validate-property";
import { parseAmountInput, parseDateInput, parseYearMonthInput } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { returnToFromForm, safeReturnTo } from "@/lib/return-to";

const EXPENSES_LIST = "/expenses";

export type ActionState = { error?: string };

/** 空・不正な文字列は null。バリデーションで「未選択」と区別する */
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

function parsePaymentForm(formData: FormData) {
  const paidAtRaw = String(formData.get("paidAt") ?? "");
  return {
    paymentCategoryId: BigInt(String(formData.get("paymentCategoryId"))),
    amount: parseAmountInput(formData.get("amount")),
    propertyId: parsePropertyIdFromForm(formData),
    targetMonth: parseYearMonthInput(String(formData.get("targetMonth"))),
    // 未入力は invalid Date にし、validatePaymentForm で「出金日必須」として扱う
    paidAt: paidAtRaw ? parseDateInput(paidAtRaw) : new Date(NaN),
    payee: String(formData.get("payee") ?? "").trim() || null,
    memo: String(formData.get("memo") ?? "").trim() || null,
  };
}

function validatePaymentForm(data: ReturnType<typeof parsePaymentForm>): string | null {
  if (data.propertyId === null) {
    return "物件を選択してください。";
  }
  if (Number.isNaN(data.amount) || data.amount <= 0) {
    return "金額を入力してください。";
  }
  if (!data.targetMonth) {
    return "対象月を選択してください。";
  }
  if (Number.isNaN(data.paidAt.getTime())) {
    return "出金日を選択してください。";
  }
  return null;
}

export async function createPayment(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const userId = await getCurrentUserId();
  const data = parsePaymentForm(formData);

  const validationError = validatePaymentForm(data);
  if (validationError) {
    return { error: validationError };
  }

  const propertyError = await assertUserPropertyId(userId, data.propertyId!);
  if (propertyError) {
    return { error: propertyError };
  }

  await prisma.payment.create({
    data: {
      userId,
      paymentCategoryId: data.paymentCategoryId,
      amount: data.amount,
      propertyId: data.propertyId!,
      targetMonth: data.targetMonth!,
      paidAt: data.paidAt,
      payee: data.payee,
      memo: data.memo,
    },
  });

  revalidatePath("/expenses");
  revalidatePath("/");
  redirect(returnToFromForm(formData, EXPENSES_LIST));
}

export async function updatePayment(
  id: bigint,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const userId = await getCurrentUserId();
  const data = parsePaymentForm(formData);

  // 他人のレコード更新を防ぐため、更新前に userId 付きで存在確認
  const existing = await prisma.payment.findFirst({ where: { id, userId } });
  if (!existing) {
    return { error: "支出記録が見つかりません。" };
  }

  const validationError = validatePaymentForm(data);
  if (validationError) {
    return { error: validationError };
  }

  const propertyError = await assertUserPropertyId(userId, data.propertyId!);
  if (propertyError) {
    return { error: propertyError };
  }

  await prisma.payment.update({
    where: { id },
    data: {
      paymentCategoryId: data.paymentCategoryId,
      amount: data.amount,
      propertyId: data.propertyId!,
      targetMonth: data.targetMonth!,
      paidAt: data.paidAt,
      payee: data.payee,
      memo: data.memo,
    },
  });

  revalidatePath("/expenses");
  revalidatePath("/");
  redirect(returnToFromForm(formData, EXPENSES_LIST));
}

/** 削除は deleteMany（id + userId）で、存在しなくてもエラーにしない */
export async function deletePayment(id: bigint, returnTo?: string) {
  const userId = await getCurrentUserId();
  await prisma.payment.deleteMany({ where: { id, userId } });
  revalidatePath("/expenses");
  revalidatePath("/");
  redirect(safeReturnTo(returnTo, EXPENSES_LIST));
}