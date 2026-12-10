"use client";

import Link from "next/link";
import { useActionState } from "react";
import { PasswordField } from "@/components/forms/password-input";
import type { AuthState } from "@/lib/auth/actions";
import { Home } from "lucide-react";

type AuthCardProps = {
  title: string;
  subtitle: string;
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  submitLabel: string;
  alternate: { href: string; label: string; linkText: string };
  extraFields?: React.ReactNode;
  passwordAutoComplete?: "current-password" | "new-password";
  forgotPasswordHref?: string;
};

export function AuthCard({
  title,
  subtitle,
  action,
  submitLabel,
  alternate,
  extraFields,
  passwordAutoComplete = "current-password",
  forgotPasswordHref,
}: AuthCardProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-12">
      <MotionBrand />
      <h1 className="mt-8 text-center text-3xl font-medium text-[#426c4c]">{title}</h1>
      <p className="mt-2 text-center text-sm text-[#7c8985]">{subtitle}</p>
      <form
        action={formAction}
        className="mt-8 space-y-4 rounded-2xl border border-[#dce2da] bg-white p-6 shadow-sm"
      >
        {extraFields}
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-[#426c4c]">メールアドレス</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm outline-none focus:border-[#65966a]"
            placeholder="owner@example.com"
          />
        </label>
        <div className="space-y-1.5">
          <PasswordField name="password" label="パスワード" autoComplete={passwordAutoComplete} />
          {forgotPasswordHref ? (
            <p className="text-right text-xs">
              <Link
                href={forgotPasswordHref}
                className="font-medium text-[#426c4c] underline-offset-2 hover:underline"
              >
                パスワードをお忘れの方
              </Link>
            </p>
          ) : null}
        </div>
        {state.error ? (
          <p className="rounded-lg bg-[#fff0f0] px-3 py-2 text-sm text-[#c45c5c]">{state.error}</p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-full bg-[#65966a] text-sm font-medium text-white disabled:opacity-60"
        >
          {pending ? "処理中…" : submitLabel}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[#7c8985]">
        {alternate.label}{" "}
        <Link
          href={alternate.href}
          className="font-medium text-[#426c4c] underline-offset-2 hover:underline"
        >
          {alternate.linkText}
        </Link>
      </p>
    </div>
  );
}

function MotionBrand() {
  return (
    <div className="flex flex-col items-center gap-2">
      <Home className="h-10 w-10 text-[#426c4c]" strokeWidth={1.75} />
      <span className="text-2xl tracking-wide text-[#426c4c]">HOME</span>
    </div>
  );
}
