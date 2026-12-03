import Link from "next/link";
import { UserRound } from "lucide-react";

export function AccountSettingsLink({
  className = "",
}: {
  className?: string;
}) {
  return (
    <Link
      href="/mypage"
      className={`inline-flex shrink-0 items-center gap-2 rounded-full border border-[#b8d4ba] bg-[#eaf5e6] px-3.5 py-2 text-sm font-medium text-[#2d5040] shadow-sm transition hover:border-[#65966a] hover:bg-[#dcecd6] sm:px-4 ${className}`}
      aria-label="アカウント設定（マイページ）"
    >
      <UserRound className="h-[18px] w-[18px] shrink-0" aria-hidden />
      <span className="whitespace-nowrap">アカウント設定</span>
    </Link>
  );
}