/** デモ・開発用の固定ユーザー ID（seed と一致） */
export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

export const SESSION_COOKIE = "home_user_id";

/** 収入フォームのカテゴリー（Figma 1-6 / 1-7） */
export const INCOME_CATEGORY_NAMES = [
  "家賃",
  "共益費",
  "礼金",
  "更新料",
  "その他",
] as const;

/** 支出フォームのカテゴリー（Figma 1-9 / 1-10） */
export const PAYMENT_CATEGORY_NAMES = [
  "修繕費",
  "管理費",
  "保険料",
  "固定資産税",
  "ローン利息",
  "その他",
] as const;

export const NAV_ITEMS = [
  { href: "/", label: "ホーム", icon: "home" as const },
  { href: "/properties", label: "物件管理", icon: "building" as const },
  { href: "/income", label: "収入", icon: "wallet" as const },
  { href: "/expenses", label: "支出", icon: "credit-card" as const },
] as const;

export const THEME = {
  bg: "#fcfdf9",
  sidebar: "#eaf5e6",
  sidebarActive: "#dcecd6",
  primary: "#65966a",
  text: "#354a43",
  textMuted: "#7c8985",
  border: "#dce2da",
  cardAi: "#f1f7ee",
  brand: "#426c4c",
} as const;