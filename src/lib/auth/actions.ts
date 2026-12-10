/**
 * 認証まわりの Server Actions。
 * パスワードは bcrypt のみ（平文保存・バイパスなし）。サインイン成功時は
 * session 行を作り Cookie にセッション ID を httpOnly でセットする。
 */
"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  buildPasswordResetUrl,
  createPasswordResetToken,
  hashPasswordResetToken,
  passwordResetExpiresAt,
  resolveRequestOrigin,
} from "@/lib/auth/password-reset";
import { sendPasswordResetEmail } from "@/lib/auth/send-password-reset-email";
import { getSessionUserId, SESSION_COOKIE } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export type AuthState = { error?: string; success?: string };

export type PasswordChangeState = { error?: string; success?: string };

export type PasswordResetRequestState = { error?: string; success?: string };

export type PasswordResetState = { error?: string; success?: string };

const PASSWORD_RESET_SENT_MESSAGE =
  "入力いただいたメールアドレス宛に、パスワード再設定の案内を送信しました。メールが届かない場合は、入力したアドレスをご確認ください。";

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "").trim();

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

  await createSessionAndSetCookie(user.id);
  redirect("/");
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "").trim();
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

  await createSessionAndSetCookie(user.id);
  redirect("/");
}

export async function signOut() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;

  if (sessionId) {
    await prisma.session.delete({ where: { id: sessionId } }).catch(() => undefined);
  }

  cookieStore.delete(SESSION_COOKIE);
  redirect("/signin");
}

async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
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

/** 登録の有無を返さず同じ成功メッセージにする（メールアドレスの存在を漏らさない） */
export async function requestPasswordReset(
  _prev: PasswordResetRequestState,
  formData: FormData,
): Promise<PasswordResetRequestState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!email) {
    return { error: "メールアドレスを入力してください。" };
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    const token = createPasswordResetToken();
    const tokenHash = hashPasswordResetToken(token);
    const expiresAt = passwordResetExpiresAt();

    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    const origin = await resolveRequestOrigin();
    const resetUrl = buildPasswordResetUrl(origin, token);
    await sendPasswordResetEmail({ to: email, resetUrl });
  }

  return { success: PASSWORD_RESET_SENT_MESSAGE };
}

export async function resetPasswordWithToken(
  _prev: PasswordResetState,
  formData: FormData,
): Promise<PasswordResetState> {
  const token = String(formData.get("token") ?? "").trim();
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!token) {
    return { error: "再設定リンクが無効です。もう一度やり直してください。" };
  }

  if (!newPassword || !confirmPassword) {
    return { error: "すべての項目を入力してください。" };
  }

  if (newPassword.length < 6) {
    return { error: "パスワードは6文字以上にしてください。" };
  }

  if (newPassword !== confirmPassword) {
    return { error: "パスワード（確認）が一致しません。" };
  }

  const tokenHash = hashPasswordResetToken(token);

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!record || record.expiresAt < new Date()) {
    if (record) {
      await prisma.passwordResetToken.delete({ where: { id: record.id } }).catch(() => undefined);
    }
    return { error: "リンクの有効期限が切れているか、無効です。再度リクエストしてください。" };
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    });
    await tx.passwordResetToken.deleteMany({ where: { userId: record.userId } });
  });

  return {
    success: "パスワードを再設定しました。新しいパスワードでログインしてください。",
  };
}

const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30;

function sessionExpiresAt(): Date {
  return new Date(Date.now() + SESSION_MAX_AGE_SEC * 1000);
}

/** 1 ユーザー 1 セッションに揃え、新規ログインで古い Cookie を無効化 */
async function createSessionAndSetCookie(userId: string) {
  await prisma.session.deleteMany({ where: { userId } });

  const session = await prisma.session.create({
    data: { userId, expiresAt: sessionExpiresAt() },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, session.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}
