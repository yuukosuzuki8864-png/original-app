type SendPasswordResetEmailParams = {
  to: string;
  resetUrl: string;
};

/**
 * 本番では Resend / SendGrid 等に差し替えてください。
 * 開発時はサーバーログにリセット URL を出力します。
 */
export async function sendPasswordResetEmail({
  to,
  resetUrl,
}: SendPasswordResetEmailParams): Promise<void> {
  if (process.env.NODE_ENV === "production" && process.env.PASSWORD_RESET_WEBHOOK_URL) {
    await fetch(process.env.PASSWORD_RESET_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to, resetUrl, type: "password_reset" }),
    }).catch((err) => {
      console.error("[password-reset] webhook failed:", err);
    });
    return;
  }

  console.info(
    `[password-reset] 再設定リンク（開発用） to=${to}\n  ${resetUrl}`,
  );
}