"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserRound } from "lucide-react";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { formatJapaneseDate } from "@/lib/format";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const today = formatJapaneseDate(new Date());

  return (
    <div className="flex min-h-screen bg-[#fcfdf9] text-[#354a43]">
      <Sidebar pathname={pathname} />
      <div className="flex min-h-screen flex-1 flex-col pb-24 lg:pb-0">
        <header className="flex items-center justify-between border-b border-[#dce2da]/80 px-5 py-4 lg:hidden">
          <Link href="/" className="text-xl font-normal tracking-wide text-[#426c4c]">
            HOME
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#7c8985]">{today}</span>
            <Link
              href="/mypage"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#eaf5e6]"
              aria-label="マイページ"
            >
              <UserRound className="h-[18px] w-[18px] text-[#426c4c]" />
            </Link>
          </div>
        </header>
        <main className="flex-1 px-5 py-6 lg:px-12 lg:py-6">{children}</main>
        <MobileNav />
      </div>
    </div>
  );
}