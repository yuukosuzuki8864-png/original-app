import type { ReactNode } from "react";

export function FormField({
  label,
  name,
  required,
  children,
}: {
  label: string;
  name: string;
  required?: boolean;
  children?: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-[#426c4c]">
        {label}
        {required ? <span className="text-[#c45c5c]"> *</span> : null}
      </span>
      {children ?? (
        <input
          name={name}
          required={required}
          className="w-full rounded-xl border border-[#dce2da] bg-white px-4 py-3 text-sm outline-none focus:border-[#65966a]"
        />
      )}
    </label>
  );
}
