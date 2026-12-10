"use client";

import { useActionState } from "react";
import { PasswordField } from "@/components/forms/password-input";
import { changePassword, type PasswordChangeState } from "@/lib/auth/actions";

export function PasswordChangeForm() {
  const [state, formAction, pending] = useActionState<PasswordChangeState, FormData>(
    changePassword,
    {},
  );

  return (
    <section className="space-y-4 rounded-xl border border-[#dce2da] bg-white p-6">
      <div className="space-y-1">
        <h2 className="text-lg font-medium text-[#354a43]">パスワードの変更</h2>
        <p className="text-sm text-[#7c8985]">
          現在のパスワードを入力し、新しいパスワードを2回入力して確認してください。
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <PasswordField
          name="currentPassword"
          label="現在のパスワード"
          autoComplete="current-password"
        />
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
          className="h-11 rounded-full bg-[#65966a] px-6 text-sm font-medium text-white disabled:opacity-60"
        >
          {pending ? "変更中…" : "パスワードを変更する"}
        </button>
      </form>
    </section>
  );
}
