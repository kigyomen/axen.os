import { tokyoTodayKey } from "@/lib/streak";
import { quoteForDate } from "@/lib/quotes";

/**
 * ホームの「今日の名言」。文字だけのカード(1円坊の画像は付けない)。
 * 日本時間(Asia/Tokyo)の日付で、1日1個に固定する。
 * 日本語に訳したものには「（意訳）」と表示する。
 */
export function QuoteCard() {
  const quote = quoteForDate(tokyoTodayKey());
  return (
    <figure className="rounded-3xl border border-border bg-surface p-4 md:p-5">
      <figcaption className="text-xs font-bold text-muted-foreground">今日の名言</figcaption>
      <blockquote className="mt-2 text-base leading-relaxed font-bold break-words text-foreground">
        「{quote.text}」
        {quote.translated ? (
          <span className="ml-1 text-xs font-medium text-muted-foreground">（意訳）</span>
        ) : null}
      </blockquote>
      <p className="mt-2 text-xs break-words text-muted-foreground">
        <span className="font-semibold text-foreground">{quote.person}</span>
        {" ／ 出典："}
        {quote.source}
      </p>
    </figure>
  );
}
