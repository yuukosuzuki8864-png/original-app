"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, type PasswordResetRequestState } from "@/lib/auth/actions";
import { Home } from "lucide-react";

type ForgotPasswordFormProps = {
  defaultEmail?: string;
  backHref: string;
  backLabel: string;
  variant?: "standalone" | "embedded";
};

export function ForgotPasswordForm({
  defaultEmail = "",
  backHref,
  backLabel,
  variant = "standalone",
}: ForgotPasswordFormProps) {
  const [state, formAction, pending] = useActionState<PasswordResetRequestState, FormData>(
    requestPasswordReset,
    {},
  );

  const embedded = variant === "embedded";

  return (
    <div
      className={
        embedded
          ? "mx-auto max-w-2xl space-y-5"
          : "mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-12"
      }
    >
      {!embedded ? (
        <div className="flex flex-col items-center gap-2">
          <Home className="h-10 w-10 text-[#426c4c]" strokeWidth={1.75} />
          <span className="text-2xl tracking-wide text-[#426c4c]">HOME</span>
        </div>
      ) : null}
      <h1
        className={
          embedded
            ? "text-2xl font-medium text-[#354a43]"
            : "mt-8 text-center text-3xl font-medium text-[#426c4c]"
        }
      >
        パスワードの再設定
      </h1>
      <p
        className={embedded ? "text-sm text-[#7c8985]" : "mt-2 text-center text-sm text-[#7c8985]"}
      >
        登録済みのメールアドレスを入力してください。再設定用のリンクをお送りします。
      </p>
      <form
        action={formAction}
        className={
          embedded
            ? "space-y-4 rounded-xl border border-[#dce2da] bg-white p-6"
            : "mt-8 space-y-4 rounded-2xl border border-[#dce2da] bg-white p-6 shadow-sm"
        }
      >
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-[#426c4c]">メールアドレス</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={defaultEmail}
            readOnly={Boolean(defaultEmail)}
            className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm outline-none focus:border-[#65966a] read-only:bg-[#f6f8f5] read-only:text-[#7c8985]"
            placeholder="owner@example.com"
          />
        </label>
        {state.error ? (
          <p className="rounded-lg bg-[#fff0f0] px-3 py-2 text-sm text-[#c45c5c]">{state.error}</p>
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
          {pending ? "送信中…" : "再設定リンクを送信"}
        </button>
      </form>
      <p
        className={embedded ? "text-sm text-[#7c8985]" : "mt-6 text-center text-sm text-[#7c8985]"}
      >
        <Link
          href={backHref}
          className="font-medium text-[#426c4c] underline-offset-2 hover:underline"
        >
          {backLabel}
        </Link>
      </p>
    </div>
  );
}
