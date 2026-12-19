// 活動カレンダー: 日ごとの行動回数 countActivityByDay() / 色の段階 activityLevel() の単体テスト。
import { test } from "node:test";
import assert from "node:assert/strict";
import { activityLevel, countActivityByDay } from "./streak.ts";

const jst = (local) => new Date(`${local}+09:00`).toISOString();
// 2026-12-18(金) 日本時間12:00
const NOW = new Date(jst("2026-12-18T12:00:00"));
const countOf = (days, date) => days.find((d) => d.date === date)?.count;

test("直近12週間(84マス)を、日曜はじまりの週ごとに並べる", () => {
  const days = countActivityByDay([], NOW);
  assert.equal(days.length, 84);
  assert.equal(days[0].date, "2026-09-27"); // 11週前の日曜
  assert.equal(new Date(`${days[0].date}T00:00:00Z`).getUTCDay(), 0);
  assert.equal(days[83].date, "2026-12-19"); // 今週の土曜(まだ来ていない)
  assert.equal(days.find((d) => d.date === "2026-12-18").future, false);
  assert.equal(days.find((d) => d.date === "2026-12-19").future, true);
});

test("日本時間0時の前後で、別の日として数える", () => {
  const days = countActivityByDay(
    [
      jst("2026-12-16T23:59:59"), // 16日
      jst("2026-12-17T00:00:00"), // 17日
      jst("2026-12-17T08:59:59"), // 17日(世界標準時ではまだ16日)
    ],
    NOW,
  );
  assert.equal(countOf(days, "2026-12-16"), 1);
  assert.equal(countOf(days, "2026-12-17"), 2);
});

test("同じ日に複数回行動したら、その回数を数える", () => {
  const days = countActivityByDay(
    [jst("2026-12-18T07:00:00"), jst("2026-12-18T10:00:00"), jst("2026-12-18T11:30:00"), new Date(jst("2026-12-18T11:59:00"))],
    NOW,
  );
  assert.equal(countOf(days, "2026-12-18"), 4);
});

test("行動0件なら、すべてのマスが0回", () => {
  const days = countActivityByDay([], NOW);
  assert.ok(days.every((d) => d.count === 0));
});

test("期間より前・未来・読めない日時は数えない", () => {
  const days = countActivityByDay(
    [jst("2026-09-26T12:00:00"), jst("2026-12-19T10:00:00"), "not-a-date", jst("2026-09-27T00:00:00")],
    NOW,
  );
  assert.equal(days.reduce((sum, d) => sum + d.count, 0), 1);
  assert.equal(countOf(days, "2026-09-27"), 1);
});

test("回数を4段階の色に分ける: 0回 / 1回 / 2〜3回 / 4回以上", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 10].map(activityLevel), [0, 1, 2, 2, 3, 3]);
});
