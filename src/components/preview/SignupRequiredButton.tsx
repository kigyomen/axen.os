"use client";

import Link from "next/link";
import { useState } from "react";

/**
 * 機能紹介ページ(/preview)の「この機能を使ってみる」ボタン。
 * 押すと、登録が必要な理由と登録画面へのリンクを表示するだけで、
 * 通信(API・データベース)は一切行わない。
 */
export function SignupRequiredButton({ reason }: { reason: string }) {
  const [open, setOpen] = useState(false);

  if (open) {
    return (
      <div
        role="status"
        className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3"
      >
        <p className="text-sm leading-relaxed text-foreground">{reason}</p>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/signup"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            無料で登録する
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
          >
            ログイン
          </Link>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="self-start rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
    >
      この機能を使ってみる
    </button>
  );
}
