import Link from "next/link";
import { PasswordChangeForm } from "@/components/mypage/password-change-form";
import { PageHeader } from "@/components/layout/page-header";
import { signOut } from "@/lib/auth/actions";
import { getCurrentUserProfile } from "@/lib/queries/user";

export default async function MyPage() {
  const user = await getCurrentUserProfile();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageHeader
        breadcrumb="マイページ"
        title="マイページ"
        description="プロフィール情報とアカウント操作を行います。"
      />
      <section className="space-y-4 rounded-xl border border-[#dce2da] bg-white p-6">
        <dl className="space-y-4 text-sm">
          <div>
            <dt className="text-[#7c8985]">ユーザー名</dt>
            <dd className="mt-1 text-lg font-medium">{user?.profile?.userName ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-[#7c8985]">メールアドレス</dt>
            <dd className="mt-1 text-lg font-medium">{user?.email ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-[#7c8985]">登録日</dt>
            <dd className="mt-1">
              {user?.createdAt
                ? new Intl.DateTimeFormat("ja-JP", { dateStyle: "long" }).format(user.createdAt)
                : "—"}
            </dd>
          </div>
        </dl>
        <form action={signOut}>
          <button
            type="submit"
            className="h-11 rounded-full border border-[#dce2da] px-5 text-sm font-medium text-[#426c4c] hover:bg-[#f1f7ee]"
          >
            ログアウト
          </button>
        </form>
      </section>
      <PasswordChangeForm />
      <section className="rounded-xl border border-[#dce2da] bg-white p-6">
        <h2 className="text-lg font-medium text-[#354a43]">パスワードを忘れた場合</h2>
        <p className="mt-1 text-sm text-[#7c8985]">
          現在のパスワードが分からないときは、登録メールアドレス宛に再設定リンクを送れます。
        </p>
        <Link
          href="/mypage/forgot-password"
          className="mt-4 inline-flex h-11 items-center rounded-full border border-[#dce2da] px-5 text-sm font-medium text-[#426c4c] hover:bg-[#f1f7ee]"
        >
          再設定リンクを送信する
        </Link>
      </section>
      <p className="text-xs text-[#7c8985]">
        シードユーザーで試す場合: メール <code>owner@example.com</code> / パスワード{" "}
        <code>demo</code>
      </p>
    </div>
  );
}
