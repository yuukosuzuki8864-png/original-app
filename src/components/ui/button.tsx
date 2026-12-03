import { type ButtonHTMLAttributes } from "react";

type Variant = "primary" | "outline" | "ghost";

const variantClass: Record<Variant, string> = {
  primary:
    "bg-[#65966a] border border-[#65966a] text-white hover:bg-[#56845a]",
  outline:
    "bg-white border border-[#dce2da] text-[#426c4c] hover:bg-[#f1f7ee]",
  ghost: "bg-transparent border border-transparent text-[#426c4c] hover:bg-[#eaf5e6]",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({
  variant = "primary",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-full px-[18px] text-sm font-medium transition-colors disabled:opacity-50 ${variantClass[variant]} ${className}`}
      {...props}
    />
  );
}