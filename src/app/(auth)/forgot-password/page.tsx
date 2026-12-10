import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

type PageProps = {
  searchParams: Promise<{ from?: string }>;
};

export default async function ForgotPasswordPage({ searchParams }: PageProps) {
  const { from } = await searchParams;
  const fromMypage = from === "mypage";

  return (
    <ForgotPasswordForm
      backHref={fromMypage ? "/mypage" : "/signin"}
      backLabel={fromMypage ? "マイページに戻る" : "ログイン画面に戻る"}
    />
  );
}
