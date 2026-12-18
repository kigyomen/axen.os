/**
 * 連続記録(ストリーク)の計算。データベースには触れない純粋な関数だけを置く。
 *
 * ルール:
 * - 1日に「タスク完了」「お金の記録」「アイデア追加」のどれか1つでもあれば、その日をカウントする
 * - 1日の区切りは日本時間(Asia/Tokyo)の0時
 * - 今日まだ行動がなくても、昨日まで続いていれば今日中は途切れない扱い
 */
import { MASCOT_STREAK_LINES, MASCOT_STREAK_LONG_DAYS } from "./mascot-lines";

/** 日本時間はUTC+9で、サマータイムがないため常に9時間ずらせばよい。 */
const TOKYO_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 日時(ISO文字列やDate)を、日本時間の日付キー("YYYY-MM-DD")に変換する。
 * 解釈できない値はnullを返す(計算から除外する)。
 */
export function toTokyoDateKey(value: string | Date): string | null {
  const ms = value instanceof Date ? value.getTime() : Date.parse(value);
  if (Number.isNaN(ms)) return null;
  return new Date(ms + TOKYO_OFFSET_MS).toISOString().slice(0, 10);
}

/**
 * 日本時間(Asia/Tokyo)の「今日」の日付("YYYY-MM-DD")を返す。
 * new Date().toISOString() は世界標準時の日付になり、日本時間の0時〜9時は
 * 「昨日」になってしまうため、今日の日付が必要な場面ではこちらを使う。
 */
export function tokyoTodayKey(now: Date = new Date()): string {
  return toTokyoDateKey(now) ?? new Date().toISOString().slice(0, 10);
}

/** 日付キー("YYYY-MM-DD")を days 日ずらす。 */
function shiftDateKey(key: string, days: number): string {
  return new Date(Date.parse(`${key}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/**
 * - none: 行動の記録が1件もない
 * - pending: 今日はまだだが、昨日まで続いている(今日中は途切れない)
 * - cleared: 今日すでに行動した
 * - broken: 過去に記録はあるが、昨日も今日も行動がなく途切れた
 */
export type StreakStatus = "none" | "pending" | "cleared" | "broken";

export interface StreakResult {
  /** 現在の連続日数(今日まだの場合は昨日までの日数) */
  current: number;
  /** これまでの最高記録(日数) */
  best: number;
  status: StreakStatus;
}

/**
 * 行動した日時の一覧から、現在の連続日数と最高記録を計算する。
 * 同じ日に何回行動しても1日として数える。未来の日付(端末の時計ずれ等)は数えない。
 */
export function calcStreak(timestamps: Iterable<string | Date>, now: Date = new Date()): StreakResult {
  const today = toTokyoDateKey(now);
  if (!today) return { current: 0, best: 0, status: "none" };

  const days = new Set<string>();
  for (const value of timestamps) {
    const key = toTokyoDateKey(value);
    if (key && key <= today) days.add(key);
  }

  if (days.size === 0) return { current: 0, best: 0, status: "none" };

  // 最高記録: 日付を古い順に並べ、前日と続いている区間の最大の長さ
  const sorted = [...days].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of sorted) {
    run = prev !== null && shiftDateKey(prev, 1) === key ? run + 1 : 1;
    if (run > best) best = run;
    prev = key;
  }

  // 現在の連続: 今日(なければ昨日)から1日ずつさかのぼって数える
  const yesterday = shiftDateKey(today, -1);
  const start = days.has(today) ? today : days.has(yesterday) ? yesterday : null;
  if (start === null) return { current: 0, best, status: "broken" };

  let current = 0;
  for (let key = start; days.has(key); key = shiftDateKey(key, -1)) {
    current += 1;
  }
  return { current, best, status: start === today ? "cleared" : "pending" };
}

/**
 * 連続記録の状態に合わせて、1円坊のセリフ(src/lib/mascot-lines.ts)を選び、
 * {n}・{best} を実際の日数に置き換えて返す。
 */
export function streakMessage(result: StreakResult): string {
  const line =
    result.status === "none"
      ? MASCOT_STREAK_LINES.none
      : result.status === "pending"
        ? MASCOT_STREAK_LINES.pending
        : result.status === "broken"
          ? MASCOT_STREAK_LINES.broken
          : result.current >= MASCOT_STREAK_LONG_DAYS
            ? MASCOT_STREAK_LINES.clearedLong
            : MASCOT_STREAK_LINES.cleared;
  return line.replaceAll("{n}", String(result.current)).replaceAll("{best}", String(result.best));
}
