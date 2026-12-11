import { AuthCard } from "@/components/auth/auth-card";
import { signIn } from "@/lib/auth/actions";
import { getSessionUserId } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function SignInPage() {
  if (await getSessionUserId()) {
    redirect("/");
  }
  return (
    <AuthCard
      title="ログイン"
      subtitle="メールアドレスとパスワードでサインインします。"
      action={signIn}
      submitLabel="ログイン"
      forgotPasswordHref="/forgot-password"
      alternate={{
        href: "/signup",
        label: "アカウントをお持ちでない方は",
        linkText: "新規登録",
      }}
    />
  );
}
