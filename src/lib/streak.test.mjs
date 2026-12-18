// 連続記録(ストリーク)の計算 calcStreak() / streakMessage() の単体テスト。
// 実行方法:
//   node --import ./src/test-support/register-alias.mjs --test src/lib/streak.test.mjs
// 1日の区切りは日本時間(Asia/Tokyo)の0時。日本時間0時 = 世界標準時(UTC)の前日15時。
import { test } from "node:test";
import assert from "node:assert/strict";
import { calcStreak, streakMessage, toTokyoDateKey } from "./streak.ts";

/** 日本時間の日時を、データベースと同じ世界標準時(UTC)のISO文字列にする。 */
const jst = (local) => new Date(`${local}+09:00`).toISOString();
/** 「今」= 日本時間 2026-12-18 の昼12時 */
const NOW = new Date(jst("2026-12-18T12:00:00"));

test("日本時間の0時の前後で、別の日として数える", () => {
  // 23:59:59 は 12/17、0:00:00 は 12/18
  assert.equal(toTokyoDateKey(jst("2026-12-17T23:59:59")), "2026-12-17");
  assert.equal(toTokyoDateKey(jst("2026-12-18T00:00:00")), "2026-12-18");
  // 世界標準時の日付ではなく日本時間の日付になる(UTC 15:00 = 日本時間の翌日0時)
  assert.equal(toTokyoDateKey("2026-12-17T15:00:00Z"), "2026-12-18");
  assert.equal(toTokyoDateKey("2026-12-17T14:59:59Z"), "2026-12-17");

  // 0時の前後の2回の行動は「2日連続」になる
  const result = calcStreak([jst("2026-12-17T23:59:59"), jst("2026-12-18T00:00:00")], NOW);
  assert.deepEqual(result, { current: 2, best: 2, status: "cleared" });
});

test("同じ日に何回行動しても1日として数える", () => {
  const result = calcStreak(
    [
      jst("2026-12-18T00:00:01"),
      jst("2026-12-18T09:30:00"),
      jst("2026-12-18T23:59:59"),
      jst("2026-12-17T08:00:00"),
      jst("2026-12-17T21:00:00"),
    ],
    new Date(jst("2026-12-18T23:59:59")),
  );
  assert.deepEqual(result, { current: 2, best: 2, status: "cleared" });
});

test("1日空いたら連続はそこで途切れる(最高記録は残る)", () => {
  // 12/12〜12/15 の4日連続 → 12/16 は空き → 12/17・12/18 の2日連続
  const result = calcStreak(
    ["12", "13", "14", "15", "17", "18"].map((d) => jst(`2026-12-${d}T10:00:00`)),
    NOW,
  );
  assert.deepEqual(result, { current: 2, best: 4, status: "cleared" });
});

test("今日まだ行動がなくても、昨日まで続いていれば途切れない", () => {
  const result = calcStreak(
    ["14", "15", "16", "17"].map((d) => jst(`2026-12-${d}T10:00:00`)),
    NOW,
  );
  assert.deepEqual(result, { current: 4, best: 4, status: "pending" });
});

test("昨日も今日も行動がなければ途切れる(broken)", () => {
  const result = calcStreak(
    ["10", "11", "12", "16"].map((d) => jst(`2026-12-${d}T10:00:00`)),
    NOW,
  );
  assert.deepEqual(result, { current: 0, best: 3, status: "broken" });
});

test("記録が0件なら0日(none)", () => {
  assert.deepEqual(calcStreak([], NOW), { current: 0, best: 0, status: "none" });
  // 解釈できない値だけなら0件と同じ扱い
  assert.deepEqual(calcStreak(["not-a-date"], NOW), { current: 0, best: 0, status: "none" });
});

test("月をまたいでも連続として数え、未来の日時は数えない", () => {
  const now = new Date(jst("2027-01-01T12:00:00"));
  const result = calcStreak(
    [jst("2026-12-30T10:00:00"), jst("2026-12-31T10:00:00"), jst("2027-01-01T10:00:00"), jst("2027-01-05T10:00:00")],
    now,
  );
  assert.deepEqual(result, { current: 3, best: 3, status: "cleared" });
});

test("状態に合わせて1円坊のセリフを選び、{n}と{best}を置き換える", () => {
  assert.equal(streakMessage({ current: 0, best: 0, status: "none" }), "今日の1個目、俺が見届けてやるよ。");
  assert.equal(
    streakMessage({ current: 4, best: 4, status: "pending" }),
    "昨日まで4日連続。今日の分、まだだよ？",
  );
  assert.equal(streakMessage({ current: 6, best: 6, status: "cleared" }), "今日の分クリア。えらい、まじで。");
  assert.equal(
    streakMessage({ current: 7, best: 7, status: "cleared" }),
    '7日連続。もう"口だけ"とは言わせない。',
  );
  assert.equal(
    streakMessage({ current: 0, best: 12, status: "broken" }),
    "記録は途切れた。でも最高12日は消えない。また今日から。",
  );
});
