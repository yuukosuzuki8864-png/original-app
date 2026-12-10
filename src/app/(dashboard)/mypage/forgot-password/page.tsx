import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { PageHeader } from "@/components/layout/page-header";
import { getCurrentUserProfile } from "@/lib/queries/user";

export default async function MyPageForgotPasswordPage() {
  const user = await getCurrentUserProfile();

  return (
    <>
      <PageHeader
        breadcrumb="マイページ"
        title="パスワードの再設定"
        description="メールで送られたリンクから、新しいパスワードを設定できます。"
      />
      <ForgotPasswordForm
        variant="embedded"
        defaultEmail={user?.email ?? ""}
        backHref="/mypage"
        backLabel="マイページに戻る"
      />
    </>
  );
}
