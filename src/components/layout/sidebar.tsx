import Link from "next/link";
import {
  Building2,
  CreditCard,
  Home,
  Wallet,
} from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants";

const iconMap = {
  home: Home,
  building: Building2,
  wallet: Wallet,
  "credit-card": CreditCard,
} as const;

export function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="hidden min-h-screen w-[248px] shrink-0 flex-col gap-12 overflow-hidden bg-[#eaf5e6] px-[22px] pt-9 lg:flex">
      <Link
        href="/"
        className="flex items-center gap-4 rounded-xl pl-[18px] pr-2 py-2 text-[#426c4c] transition-colors hover:bg-[#dcecd6]/60"
      >
        <Home className="h-8 w-8 shrink-0" strokeWidth={1.75} />
        <span className="text-[27px] tracking-wide">HOME</span>
      </Link>
      <nav className="flex flex-col gap-2.5">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = iconMap[item.icon];
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex h-[58px] items-center gap-5 rounded-xl px-5 text-[18px] transition-colors ${
                active
                  ? "bg-[#dcecd6] font-medium text-[#426c4c]"
                  : "text-[#426c4c] hover:bg-[#dcecd6]/60"
              }`}
            >
              <Icon className="h-6 w-6 shrink-0" strokeWidth={1.75} />
              <span className="flex-1">{item.label}</span>
              {active ? (
                <span className="h-[5px] w-[5px] rounded-full bg-[#65966a]" />
              ) : null}
            </Link>
          );
        })}
      </nav>
      <SidebarFooter />
    </aside>
  );
}

function SidebarFooter() {
  return (
    <div className="relative mt-auto pb-10">
      <p className="rotate-[-12deg] font-[family-name:var(--font-accent)] text-lg leading-snug text-[#82947c]">
        Good harvest
        <br />
        &nbsp;&nbsp;&nbsp;&nbsp;Better tomorrow
        <br />
        &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;♡
      </p>
    </div>
  );
}