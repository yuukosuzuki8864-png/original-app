"use client";

import { useState } from "react";

function formatDigits(digits: string): string {
  if (!digits) return "";
  return Number(digits).toLocaleString("ja-JP");
}

export function FormattedAmountInput({
  name = "amount",
  defaultValue,
  required = true,
}: {
  name?: string;
  defaultValue?: number;
  required?: boolean;
}) {
  const initialDigits =
    defaultValue !== undefined && !Number.isNaN(defaultValue)
      ? String(defaultValue)
      : "";

  const [display, setDisplay] = useState(formatDigits(initialDigits));

  return (
    <input
      name={name}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      required={required}
      value={display}
      placeholder="0"
      className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm"
      onChange={(event) => {
        const digits = event.target.value.replace(/\D/g, "");
        setDisplay(formatDigits(digits));
      }}
    />
  );
}