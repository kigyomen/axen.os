"use client";

import Image from "next/image";
import { useEffect } from "react";

/** 表示してから消えるまでの時間(1〜2秒) */
const CHEER_DURATION_MS = 1800;

/**
 * 追加(保存)できたときに、画面の下に小さく出る1円坊の一言。
 * 一定時間後にonDismissを呼んで消える。続けて追加したときは、
 * 呼び出し側でkeyを変えれば表示時間がやり直される。
 *
 * 端末で「視差効果を減らす」(動きを減らす設定)がオンのときは、
 * globals.css の設定で動き(ふわっと出る・消える)をなくし、そのまま表示・非表示にする。
 * 画面の操作を邪魔しないよう、タップは下の画面にそのまま通す。
 */
export function MascotCheer({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, CHEER_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 md:bottom-[calc(2rem+env(safe-area-inset-bottom))]"
    >
      <div className="animate-mascot-cheer flex max-w-full items-center gap-2 rounded-full border border-border bg-surface py-1.5 pr-4 pl-1.5 shadow-lg">
        {/* ダークモードでは1円坊の紺色の線が背景に溶けるため、淡い丸を後ろに敷く */}
        <span className="h-8 w-8 shrink-0 rounded-full in-data-[theme=dark]:bg-[#dce3f5]">
          <Image
            src="/mascot/ichienbo.svg"
            alt=""
            width={32}
            height={32}
            unoptimized
            className="h-8 w-8"
          />
        </span>
        <p className="min-w-0 text-sm font-bold text-foreground">{message}</p>
      </div>
    </div>
  );
}
