"use client";

import Link from "next/link";
import { useActionState } from "react";
import { PasswordField } from "@/components/forms/password-input";
import { resetPasswordWithToken, type PasswordResetState } from "@/lib/auth/actions";
import { Home } from "lucide-react";

type ResetPasswordFormProps = {
  token: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [state, formAction, pending] = useActionState<PasswordResetState, FormData>(
    resetPasswordWithToken,
    {},
  );

  const invalidToken = !token;

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-12">
      <div className="flex flex-col items-center gap-2">
        <Home className="h-10 w-10 text-[#426c4c]" strokeWidth={1.75} />
        <span className="text-2xl tracking-wide text-[#426c4c]">HOME</span>
      </div>
      <h1 className="mt-8 text-center text-3xl font-medium text-[#426c4c]">
        新しいパスワードの設定
      </h1>
      <p className="mt-2 text-center text-sm text-[#7c8985]">
        新しいパスワードを入力してください。
      </p>
      {invalidToken ? (
        <div className="mt-8 space-y-4 rounded-2xl border border-[#dce2da] bg-white p-6 shadow-sm">
          <p className="rounded-lg bg-[#fff0f0] px-3 py-2 text-sm text-[#c45c5c]">
            リンクが無効です。もう一度パスワード再設定をリクエストしてください。
          </p>
          <Link
            href="/forgot-password"
            className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#65966a] text-sm font-medium text-white"
          >
            再設定をやり直す
          </Link>
        </div>
      ) : (
        <form
          action={formAction}
          className="mt-8 space-y-4 rounded-2xl border border-[#dce2da] bg-white p-6 shadow-sm"
        >
          <input type="hidden" name="token" value={token} />
          <PasswordField
            name="newPassword"
            label="新しいパスワード"
            autoComplete="new-password"
            minLength={6}
            hint={<span className="text-xs text-[#7c8985]">6文字以上</span>}
          />
          <PasswordField
            name="confirmPassword"
            label="新しいパスワード（確認）"
            autoComplete="new-password"
            minLength={6}
          />
          {state.error ? (
            <p className="rounded-lg bg-[#fff0f0] px-3 py-2 text-sm text-[#c45c5c]">
              {state.error}
            </p>
          ) : null}
          {state.success ? (
            <p className="rounded-lg bg-[#f1f7ee] px-3 py-2 text-sm text-[#426c4c]">
              {state.success}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="h-11 w-full rounded-full bg-[#65966a] text-sm font-medium text-white disabled:opacity-60"
          >
            {pending ? "設定中…" : "パスワードを設定する"}
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-[#7c8985]">
        <Link
          href="/signin"
          className="font-medium text-[#426c4c] underline-offset-2 hover:underline"
        >
          ログイン画面へ
        </Link>
      </p>
    </div>
  );
}
