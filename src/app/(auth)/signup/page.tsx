import { AuthCard } from "@/components/auth/auth-card";
import { signUp } from "@/lib/auth/actions";
import { getSessionUserId } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function SignUpPage() {
  if (await getSessionUserId()) {
    redirect("/");
  }
  return (
    <AuthCard
      title="新規登録"
      subtitle="物件管理を始めるためにアカウントを作成します。"
      action={signUp}
      passwordAutoComplete="new-password"
      submitLabel="登録"
      alternate={{
        href: "/signin",
        label: "すでにアカウントをお持ちの方は",
        linkText: "ログイン",
      }}
      extraFields={
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-[#426c4c]">ユーザー名</span>
          <input
            name="userName"
            required
            autoComplete="name"
            className="w-full rounded-xl border border-[#dce2da] px-4 py-3 text-sm outline-none focus:border-[#65966a]"
            placeholder="山田太郎"
          />
        </label>
      }
    />
  );
}
