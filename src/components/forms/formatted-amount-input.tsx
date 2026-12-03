"use client";

import { useEffect, useState } from "react";

export function formatAmountDigits(digits: string): string {
  if (!digits) return "";
  return Number(digits).toLocaleString("ja-JP");
}

export function FormattedAmountInput({
  name = "amount",
  defaultValue,
  digits: controlledDigits,
  onDigitsChange,
  required = true,
  placeholder = "0",
}: {
  name?: string;
  defaultValue?: number;
  digits?: string;
  onDigitsChange?: (digits: string) => void;
  required?: boolean;
  placeholder?: string;
}) {
  const isControlled = controlledDigits !== undefined;
  const initialDigits =
    defaultValue !== undefined && !Number.isNaN(defaultValue)
      ? String(defaultValue)
      : "";

  const [display, setDisplay] = useState(
    formatAmountDigits(isControlled ? controlledDigits : initialDigits),
  );

  useEffect(() => {
    if (isControlled) {
      setDisplay(formatAmountDigits(controlledDigits));
    }
  }, [controlledDigits, isControlled]);

  return (
    <input
      name={name}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      required={required}
      value={display}
      placeholder={placeholder}
      className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm placeholder:font-extralight placeholder:text-[#c5ccc8]"
      onChange={(event) => {
        const digits = event.target.value.replace(/\D/g, "");
        setDisplay(formatAmountDigits(digits));
        onDigitsChange?.(digits);
      }}
    />
  );
}