/**
 * 公式LINE(友だち追加)の案内。
 *
 * ▼ 公式LINEの「友だち追加」のURLを、下の "" の中に入れてください
 *   (例: "https://lin.ee/xxxxxxx" や "https://line.me/R/ti/p/@xxxxxxx")。
 *   空のままのあいだは、ホームの案内カードと設定画面のリンクは表示されません。
 */
export const OFFICIAL_LINE_URL = "https://lin.ee/8eIhjCg";

/** 公式LINEのURLが設定されているか(https:// で始まるときだけ表示する) */
export function hasOfficialLine(url: string = OFFICIAL_LINE_URL): boolean {
  return url.startsWith("https://");
}

/** ホームに案内カードを出す行動の合計回数(タスク完了・売上・経費・アイデア追加) */
export const OFFICIAL_LINE_MIN_ACTIONS = 3;

/** ホームの案内カードの文言 */
export const OFFICIAL_LINE_MESSAGE =
  "アプリへの要望や困りごと、公式LINEで直接送ってください。運営が1件ずつ読んで返信します。";

/** ホームの案内カードを閉じたことを、この端末に覚えておくための名前(localStorage) */
export const OFFICIAL_LINE_DISMISSED_KEY = "kigyoshiyo-official-line-dismissed";

/** ホームに案内カードを出すかどうか(URLが設定済みで、行動の合計が3回以上) */
export function shouldShowOfficialLineCard(totalActions: number, url: string = OFFICIAL_LINE_URL): boolean {
  return hasOfficialLine(url) && totalActions >= OFFICIAL_LINE_MIN_ACTIONS;
}

/** ホームの一番下に常に出す、小さな文字リンクの文言 */
export const OFFICIAL_LINE_FOOTER_TEXT = "公式LINEで要望・困りごとを送る";
