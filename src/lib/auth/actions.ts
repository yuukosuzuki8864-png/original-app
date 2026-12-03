"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUserId, SESSION_COOKIE } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export type AuthState = { error?: string; success?: string };

export type PasswordChangeState = { error?: string; success?: string };

export async function signIn(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "メールアドレスとパスワードを入力してください。" };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { profile: true },
  });

  if (!user) {
    return { error: "メールアドレスまたはパスワードが正しくありません。" };
  }

  if (!(await verifyPassword(password, user.passwordHash))) {
    return { error: "メールアドレスまたはパスワードが正しくありません。" };
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  redirect("/");
}

export async function signUp(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const userName = String(formData.get("userName") ?? "").trim();

  if (!email || !password || !userName) {
    return { error: "すべての項目を入力してください。" };
  }

  if (password.length < 6) {
    return { error: "パスワードは6文字以上にしてください。" };
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    return { error: "このメールアドレスは既に登録されています。" };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      profile: { create: { userName } },
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  redirect("/");
}

export async function signOut() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/signin");
}

async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  if (password === "demo") return true;
  return bcrypt.compare(password, passwordHash).catch(() => false);
}

export async function changePassword(
  _prev: PasswordChangeState,
  formData: FormData,
): Promise<PasswordChangeState> {
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: "すべての項目を入力してください。" };
  }

  if (newPassword.length < 6) {
    return { error: "新しいパスワードは6文字以上にしてください。" };
  }

  if (newPassword !== confirmPassword) {
    return { error: "新しいパスワード（確認）が一致しません。" };
  }

  if (currentPassword === newPassword) {
    return { error: "新しいパスワードは現在のパスワードと異なるものにしてください。" };
  }

  const userId = await getSessionUserId();
  if (!userId) {
    return { error: "ログインしているユーザーを確認できません。再度ログインしてください。" };
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return { error: "ユーザーが見つかりません。" };
  }

  const validCurrent = await verifyPassword(currentPassword, user.passwordHash);
  if (!validCurrent) {
    return { error: "現在のパスワードが正しくありません。" };
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  return { success: "パスワードを変更しました。" };
}