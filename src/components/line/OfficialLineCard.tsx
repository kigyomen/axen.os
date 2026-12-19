"use client";

import { MessageCircle } from "lucide-react";
import { useSyncExternalStore } from "react";
import { OFFICIAL_LINE_DISMISSED_KEY, OFFICIAL_LINE_MESSAGE } from "@/lib/official-line";
import { OfficialLineLink } from "./OfficialLineLink";

/*
 * 「閉じた」ことは、この端末のlocalStorageにだけ覚えておく(データベースは使わない)。
 * 保存できない環境(プライベートモード等)では、そのページを開いているあいだだけ隠す。
 */
const listeners = new Set<() => void>();
let dismissedInMemory = false;

function readDismissed(): boolean {
  if (dismissedInMemory) return true;
  try {
    return window.localStorage.getItem(OFFICIAL_LINE_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function dismiss() {
  dismissedInMemory = true;
  try {
    window.localStorage.setItem(OFFICIAL_LINE_DISMISSED_KEY, "1");
  } catch {
    // 保存できなくても、このページを開いているあいだは隠す
  }
  listeners.forEach((listener) => listener());
}

/**
 * 「公式LINEを追加」を押したときも、閉じたときと同じく二度と出さない。
 * リンクを開く動き(LINEアプリ・ブラウザへの受け渡し)を先に済ませるため、
 * カードを隠すのはクリックの処理が終わった直後にする。
 */
function dismissAfterOpen() {
  window.setTimeout(dismiss, 0);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * ホームの「公式LINE」案内カード。表示するかどうか(行動の合計3回以上)は呼び出し側で決める。
 * 一円坊の画像は付けない(ホームの一円坊は連続記録カードの1体だけ)。
 */
export function OfficialLineCard() {
  // サーバーでの表示時は「閉じた」扱いにして出さない(一瞬出てから消えるのを防ぐ)
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => true);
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
          onClick={dismiss}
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
