"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function FormActions({
  cancelHref,
  submitLabel,
}: {
  cancelHref: string;
  submitLabel: string;
}) {
  return (
    <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
      <Button type="submit" className="min-w-[120px]">
        {submitLabel}
      </Button>
      <Link
        href={cancelHref}
        className="inline-flex h-11 items-center justify-center rounded-full border border-[#dce2da] bg-white px-5 text-sm font-medium text-[#426c4c]"
      >
        キャンセル
      </Link>
    </div>
  );
}
