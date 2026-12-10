import { AuthCard } from "@/components/auth/auth-card";
import { signIn } from "@/lib/auth/actions";

export default function SignInPage() {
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
