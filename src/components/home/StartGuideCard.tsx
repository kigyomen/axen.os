import { ArrowRight, Compass } from "lucide-react";
import Link from "next/link";

/**
 * ホーム画面の「何から始める？」入口。/start-guideの診断へ誘導する。
 * ホームで一番目立たせる主役カードのため、背景を--primaryの青・文字を白にする
 * (白文字と--primaryのコントラスト比はライト5.88・ダーク4.68でいずれも4.5以上)。
 */
export function StartGuideCard() {
  return (
    <div className="rounded-3xl bg-primary p-5 text-white shadow-lg shadow-primary/25 sm:p-6">
      <div className="flex items-start gap-4">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15"
          aria-hidden
        >
          <Compass className="h-6 w-6 text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-extrabold leading-snug text-white">何から始める？</p>
          <p className="mt-1 text-sm leading-relaxed text-white">
            起業したいけど、何をすればいいか分からない？
            簡単な質問に答えると、今やるべきことが分かります。
          </p>
        </div>
      </div>
      <Link
        href="/start-guide"
        className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 text-base font-bold text-primary transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50 sm:w-auto sm:inline-flex"
      >
        最初の一歩を決める
        <ArrowRight className="h-5 w-5" aria-hidden />
      </Link>
    </div>
  );
}
