"use client";

import { useState } from "react";
import { activityLevel, type ActivityDay } from "@/lib/streak";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

/**
 * 色の4段階(0回 / 1回 / 2〜3回 / 4回以上)。アプリの青(primary)の濃さで分ける。
 * 0回のマスは文字色をうすく敷いて、ライト・ダークどちらの背景でも見えるようにする。
 */
const LEVEL_CLASSES = [
  "bg-foreground/[0.08] in-data-[theme=dark]:bg-foreground/[0.1]",
  // ダークでは背景の紺に溶けやすいため、1回・2〜3回を少し明るくする
  "bg-primary/30 in-data-[theme=dark]:bg-primary/45",
  "bg-primary/60 in-data-[theme=dark]:bg-primary/75",
  "bg-primary",
] as const;

const LEVEL_LABELS = ["0回", "1回", "2〜3回", "4回以上"] as const;

/** "YYYY-MM-DD" を「12月18日（金）」の形にする */
function formatDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${WEEKDAYS[d.getUTCDay()]}）`;
}

/**
 * 連続記録カードの中の活動カレンダー(直近12週間のマス目)。
 * 縦7マス=曜日(日〜土)、横12列=週(左が古く、右端が今週)。
 * マスを押すと、その日の日付と行動の回数を下に表示する。今日のマスには枠をつける。
 */
export function ActivityCalendar({ days, today }: { days: ActivityDay[]; today: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedDay = selected ? days.find((d) => d.date === selected) : undefined;
  const weeks = Math.ceil(days.length / 7);

  return (
    <div className="flex flex-col gap-2 md:max-w-md">
      <p className="text-xs font-bold text-muted-foreground">直近12週間の行動</p>
      <div
        className="grid gap-[3px]"
        style={{
          gridTemplateColumns: `auto repeat(${weeks}, minmax(0, 1fr))`,
          gridTemplateRows: "repeat(7, auto)",
          gridAutoFlow: "column",
        }}
      >
        {/* 左端の曜日(月・水・金だけ文字を出す) */}
        {WEEKDAYS.map((label, i) => (
          <span
            key={label}
            className="flex items-center pr-1 text-[10px] leading-none text-muted-foreground"
            aria-hidden
          >
            {i % 2 === 1 ? label : ""}
          </span>
        ))}
        {days.map((day) => {
          if (day.future) {
            return <span key={day.date} aria-hidden />;
          }
          const level = activityLevel(day.count);
          const isToday = day.date === today;
          const isSelected = day.date === selected;
          return (
            <button
              key={day.date}
              type="button"
              onClick={() => setSelected(isSelected ? null : day.date)}
              aria-pressed={isSelected}
              aria-label={`${formatDay(day.date)} ${day.count}回${isToday ? "（今日）" : ""}`}
              className={`aspect-square w-full rounded-[4px] ${LEVEL_CLASSES[level]} ${
                isToday ? "outline-2 outline-offset-1 outline-foreground" : ""
              } ${isSelected ? "ring-2 ring-amber-400" : ""}`}
            />
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="min-h-4 text-xs font-semibold text-foreground" aria-live="polite">
          {selectedDay
            ? `${formatDay(selectedDay.date)}　行動 ${selectedDay.count}回`
            : "マスを押すと回数が見られます"}
        </p>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <span>少ない</span>
          {LEVEL_CLASSES.map((cls, i) => (
            <span
              key={cls}
              className={`h-2.5 w-2.5 rounded-[3px] ${cls}`}
              title={LEVEL_LABELS[i]}
              aria-hidden
            />
          ))}
          <span>多い</span>
        </div>
      </div>
    </div>
  );
}
