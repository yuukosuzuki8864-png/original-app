"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

const inputClass =
  "w-full rounded-xl border border-[#dce2da] bg-white py-3 pl-4 pr-11 text-sm outline-none focus:border-[#65966a]";

type PasswordInputProps = {
  name: string;
  label: ReactNode;
  autoComplete?: "current-password" | "new-password" | "off";
  required?: boolean;
  minLength?: number;
  hint?: ReactNode;
};

export function PasswordField({
  name,
  label,
  autoComplete = "off",
  required = true,
  minLength,
  hint,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const inputId = useId();

  return (
    <label className="block space-y-1.5" htmlFor={inputId}>
      <span className="text-sm font-medium text-[#426c4c]">{label}</span>
      <div className="relative">
        <input
          id={inputId}
          name={name}
          type={visible ? "text" : "password"}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#65756a] hover:bg-[#f1f7ee] hover:text-[#426c4c]"
          aria-label={visible ? "パスワードを隠す" : "パスワードを表示する"}
          aria-pressed={visible}
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden />
          ) : (
            <Eye className="h-4 w-4" aria-hidden />
          )}
        </button>
      </div>
      {hint}
    </label>
  );
}
