import Image from "next/image";
import { streakMessage, tokyoTodayKey } from "@/lib/streak";
import type { StreakData } from "@/lib/supabase/streak";
import { ActivityCalendar } from "./ActivityCalendar";

/**
 * ホーム上部の「連続記録(ストリーク)」。
 * 「🔥 ◯日連続」「最高記録 ◯日」と、その横に1円坊の一言を表示する。
 * スマホでは数字の下に1円坊の一言、PCなど横に広い画面では横並びにする。
 *
 * ホーム上部の1円坊はこのカードの1体だけ。吹き出しはダークモードでも白地のまま。
 * 文字色はテーマに関係なく濃い紺(#16213e)・青(#2456e8)で固定する。
 *
 * その下に、直近12週間の活動カレンダー(マス目)を出す。
 * 連続記録と同じ読み込み結果を使うため、データベースへの問い合わせは増えない。
 */
export function StreakCard({ streak }: { streak: StreakData }) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-border bg-surface p-4 md:p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
        <div className="flex items-end justify-between gap-3 md:shrink-0 md:flex-col md:items-start md:gap-1">
          <p className="text-2xl font-extrabold tracking-tight text-foreground">
            <span aria-hidden>🔥 </span>
            {streak.current}日連続
          </p>
          <p className="rounded-full bg-surface-muted px-3 py-1 text-xs font-bold text-muted-foreground">
            最高記録 {streak.best}日
          </p>
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {/*
            ダークモードでは1円坊の紺色の線が背景に溶けるため、淡い丸を後ろに敷く。
            ホームの最上部に出る画像なので先読みする(SVGは画像最適化の対象外のため unoptimized)。
          */}
          <div className="h-14 w-14 shrink-0 rounded-full in-data-[theme=dark]:bg-[#dce3f5]">
            <Image
              src="/mascot/ichienbo.svg"
              alt="1円坊"
              width={56}
              height={56}
              unoptimized
              preload
              className="h-14 w-14"
            />
          </div>
          <div className="relative min-w-0 flex-1 rounded-3xl border border-border bg-white px-4 py-3 shadow-sm">
            {/* 吹き出しのしっぽ(1円坊の方を向く) */}
            <span
              className="absolute top-1/2 -left-[7px] h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-border bg-white"
              aria-hidden
            />
            <p className="text-[11px] font-bold text-[#2456e8]">1円坊</p>
            <p className="mt-0.5 text-sm leading-relaxed font-bold text-[#16213e]">
              {streakMessage(streak)}
            </p>
          </div>
        </div>
      </div>
      <ActivityCalendar days={streak.activity} today={tokyoTodayKey()} />
    </div>
  );
}
