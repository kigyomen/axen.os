import type { Metadata, Viewport } from "next";
import { Geist_Mono, M_PLUS_Rounded_1c } from "next/font/google";
import { AndroidBackButtonHandler } from "@/components/capacitor/AndroidBackButtonHandler";
import { ZoomGuard } from "@/components/layout/ZoomGuard";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ThemeScript } from "@/components/theme/ThemeScript";
import { THEME_COLOR_DARK, THEME_COLOR_LIGHT } from "@/lib/theme";
import "./globals.css";

// 全体の文字は丸ゴシック「M PLUS Rounded 1c」。日本語の文字は細かいファイル
// (約380個)に分割されており、ブラウザは画面で使う文字の分だけ読み込む。
// preload を有効にすると日本語分の約240ファイル(約3.7MB)が全ページで先読み
// されてしまうため無効にする。読み込みが終わるまでは端末の日本語フォント
// (fallback)で表示し、終わったら差し替える(display: swap)。
const roundedSans = M_PLUS_Rounded_1c({
  variable: "--font-rounded-sans",
  weight: ["400", "700", "800"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
  fallback: [
    "Hiragino Maru Gothic ProN",
    "Hiragino Sans",
    "Yu Gothic",
    "Meiryo",
    "system-ui",
    "sans-serif",
  ],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "起業しよ。",
  description: "アイデアを、実際のビジネスに変えるためのAIビジネス支援アプリ",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // スマートフォンでの意図しない拡大・縮小を防ぐ(iOSアプリ・Androidで有効。
  // iPhoneのSafariはこの設定を無視するため、ZoomGuardでピンチ操作を取り消す)。
  maximumScale: 1,
  userScalable: false,
  // iOSアプリ(Capacitor)のWebViewは画面全体(ステータスバー・ノッチの裏)まで
  // 広がっており、coverを指定しないとenv(safe-area-inset-*)が常に0になる。
  // 余白はglobals.cssのbody等でenv()を使って確保する(PC等ではenv()=0で変化なし)。
  viewportFit: "cover",
  // 初回ペイント時点(JS実行前)の既定値。実際の選択テーマへの反映は
  // ThemeScript(hydration前に同期実行)とThemeProvider(切り替え時)が担う。
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR_LIGHT },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR_DARK },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      // ThemeScriptがhydration前にdata-theme属性/style.colorSchemeを
      // 書き換えるため、Reactのサーバー/クライアント不一致警告を抑制する。
      suppressHydrationWarning
      className={`${roundedSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
          <AndroidBackButtonHandler />
          <ZoomGuard />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
