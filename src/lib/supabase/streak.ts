import "server-only";
import { calcStreak, countActivityByDay, type ActivityDay, type StreakResult } from "@/lib/streak";
import { createClient } from "./server";

/**
 * Supabase(PostgREST)は1回の問い合わせで返す行数に上限(既定1000件)がある。
 * 上限を超えても全件を読めるよう、PAGE_SIZE件ずつ .range() で区切って、
 * 返ってきた件数がPAGE_SIZE未満になるまで繰り返し読み込む。
 * 並び順が毎回同じでないとページの境目で行が重複・欠落するため、
 * 日時の列+id で並び順を固定する。
 */
const PAGE_SIZE = 1000;
/** 想定外の無限ループを防ぐための上限(1000件×500回=50万件)。 */
const MAX_PAGES = 500;

type TimestampSource =
  | { table: "tasks"; column: "completed_at" }
  | { table: "sales"; column: "created_at" }
  | { table: "expenses"; column: "created_at" }
  | { table: "business_ideas"; column: "created_at" };

const SOURCES: TimestampSource[] = [
  { table: "tasks", column: "completed_at" },
  { table: "sales", column: "created_at" },
  { table: "expenses", column: "created_at" },
  { table: "business_ideas", column: "created_at" },
];

/**
 * 1つの表から、行動した日時の列だけを全件読み込む。失敗したらnullを返す。
 *
 * ユーザー全体で1つの記録にするため、事業(business_id)では絞り込まない。
 * 読める行は各テーブルのRLS(user_id = auth.uid())で本人の分に限られる。
 */
async function fetchTimestamps(
  supabase: Awaited<ReturnType<typeof createClient>>,
  { table, column }: TimestampSource,
): Promise<string[] | null> {
  const values: string[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const from = page * PAGE_SIZE;
    const { data, error } = await supabase
      .from(table)
      .select(column)
      .not(column, "is", null)
      .order(column, { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      console.error(`streak: ${table}の読み込みに失敗`, error.code);
      return null;
    }
    const rows = (data ?? []) as unknown as Record<string, string | null>[];
    for (const row of rows) {
      const value = row[column];
      if (value) values.push(value);
    }
    if (rows.length < PAGE_SIZE) return values;
  }
  console.error(`streak: ${table}の件数が上限(${PAGE_SIZE * MAX_PAGES}件)を超えたため打ち切り`);
  return null;
}

/** ホームの連続記録カードに出すデータ(連続日数+活動カレンダー) */
export interface StreakData extends StreakResult {
  /** 直近12週間の日ごとの行動回数(活動カレンダー用) */
  activity: ActivityDay[];
  /** これまでの行動の合計回数(公式LINEの案内カードを出すかどうかに使う) */
  totalActions: number;
}

/**
 * ホームに表示する連続記録と、活動カレンダー(日ごとの行動回数)を計算する。
 * 活動カレンダーは連続記録と同じ読み込み結果を使い回すため、問い合わせは増えない。
 * どれか1つの表の読み込みに失敗した場合は、間違った日数を見せないようnullを返す
 * (呼び出し側は連続記録の表示を出さない)。
 */
export async function getStreak(now: Date = new Date()): Promise<StreakData | null> {
  try {
    const supabase = await createClient();
    const results = await Promise.all(SOURCES.map((source) => fetchTimestamps(supabase, source)));
    if (results.some((r) => r === null)) return null;
    const timestamps = results.flatMap((r) => r ?? []);
    return {
      ...calcStreak(timestamps, now),
      activity: countActivityByDay(timestamps, now),
      totalActions: timestamps.length,
    };
  } catch (err) {
    if (err && typeof err === "object" && "digest" in err) {
      throw err;
    }
    console.error("streak: 予期しないエラー");
    return null;
  }
}
