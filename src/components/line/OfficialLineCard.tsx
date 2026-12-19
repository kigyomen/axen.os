"use client";

import { MessageCircle } from "lucide-react";
import { OFFICIAL_LINE_MESSAGE } from "@/lib/official-line";
import { OfficialLineLink } from "./OfficialLineLink";
import { dismissOfficialLineCard, useOfficialLineCardDismissed } from "./official-line-dismissed";

/**
 * 「公式LINEを追加」を押したときも、閉じたときと同じく二度と出さない。
 * リンクを開く動き(LINEアプリ・ブラウザへの受け渡し)を先に済ませるため、
 * カードを隠すのはクリックの処理が終わった直後にする。
 */
function dismissAfterOpen() {
  window.setTimeout(dismissOfficialLineCard, 0);
}

/**
 * ホームの「公式LINE」案内カード。表示するかどうか(行動の合計3回以上)は呼び出し側で決める。
 * 一円坊の画像は付けない(ホームの一円坊は連続記録カードの1体だけ)。
 */
export function OfficialLineCard() {
  const dismissed = useOfficialLineCardDismissed();
  if (dismissed) return null;

  return (
    <section
      aria-label="公式LINEのご案内"
      className="animate-fade-in-up rounded-3xl border border-border bg-surface p-4 md:p-5"
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
          aria-hidden
        >
          <MessageCircle className="h-5 w-5" />
        </div>
        <p className="min-w-0 flex-1 text-sm leading-relaxed font-medium text-foreground">
          {OFFICIAL_LINE_MESSAGE}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={dismissOfficialLineCard}
          className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          閉じる
        </button>
        <OfficialLineLink
          onClick={dismissAfterOpen}
          className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          公式LINEを追加
        </OfficialLineLink>
      </div>
    </section>
  );
}
