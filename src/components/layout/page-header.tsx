"use client";

import Link from "next/link";
import { Plus, UserRound } from "lucide-react";
import { formatJapaneseDate } from "@/lib/format";

type PageHeaderProps = {
  breadcrumb: string;
  title: string;
  description: string;
  action?: { href: string; label: string };
};

export function PageHeader({
  breadcrumb,
  title,
  description,
  action,
}: PageHeaderProps) {
  const today = formatJapaneseDate(new Date());

  return (
    <header className="mb-4 space-y-2">
      <div className="hidden items-center justify-between lg:flex">
        <p className="text-xs text-[#7c8985]">{breadcrumb}</p>
        <div className="flex items-center gap-4">
          <p className="text-[13px] text-[#7c8985]">{today}</p>
          <Link
            href="/mypage"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf5e6]"
            aria-label="マイページ"
          >
            <UserRound className="h-[18px] w-[18px] text-[#426c4c]" />
          </Link>
        </div>
      </div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-medium lg:text-[26px]">{title}</h1>
          <p className="text-sm leading-relaxed text-[#7c8985]">{description}</p>
        </div>
        {action ? (
          <Link
            href={action.href}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#65966a] px-5 text-sm font-medium text-white lg:w-auto"
          >
            <Plus className="h-[18px] w-[18px]" />
            {action.label}
          </Link>
        ) : null}
      </div>
    </header>
  );
}