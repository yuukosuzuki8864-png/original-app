"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, CreditCard, Home, Wallet } from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants";

const iconMap = {
  home: Home,
  building: Building2,
  wallet: Wallet,
  "credit-card": CreditCard,
} as const;

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#dce2da] bg-[#fcfdf9]/95 backdrop-blur lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = iconMap[item.icon];
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs ${
                  active ? "bg-[#dcecd6] font-medium text-[#426c4c]" : "text-[#7c8985]"
                }`}
              >
                <Icon className="h-6 w-6" strokeWidth={1.75} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
