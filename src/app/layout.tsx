import type { Metadata, Viewport } from "next";
import { Klee_One, Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const notoSans = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "700"],
});

const kleeOne = Klee_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-accent",
});

export const metadata: Metadata = {
  title: {
    default: "物件管理アプリ HOME",
    template: "%s | HOME",
  },
  description:
    "物件・収入・支出を一元管理し、AIアドバイザーで経営をサポートする物件管理アプリ",
  applicationName: "HOME",
  appleWebApp: {
    capable: true,
    title: "HOME",
    statusBarStyle: "default",
  },
  icons: {
    icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }],
    apple: "/icons/icon.svg",
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#65966a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${notoSans.variable} ${kleeOne.variable} h-full`}>
      <body className="min-h-full bg-[#fcfdf9] font-[family-name:var(--font-sans)] text-[#354a43] antialiased">
        {children}
      </body>
    </html>
  );
}