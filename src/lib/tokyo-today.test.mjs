// tokyoTodayKey()(日本時間の「今日」の日付)のテスト。
// 実行方法:
//   node --import ./src/test-support/register-alias.mjs --test src/lib/tokyo-today.test.mjs
// お金の入力フォームの最初の日付と、ホームの「今日のタスク」に使う。
// 以前は世界標準時(UTC)で今日を決めていたため、日本時間の0時〜9時は「昨日」になっていた。
import { test } from "node:test";
import assert from "node:assert/strict";
import { tokyoTodayKey } from "./streak.ts";

/** 日本時間の日時をDateにする */
const jst = (local) => new Date(`${local}+09:00`);

test("日本時間の0時〜9時でも、今日は日本時間の日付になる", () => {
  for (const time of ["00:00:00", "00:00:01", "03:30:00", "08:59:59"]) {
    const now = jst(`2026-12-18T${time}`);
    // 世界標準時ではまだ前日(12/17)
    assert.equal(now.toISOString().slice(0, 10), "2026-12-17");
    // 日本時間では今日(12/18)
    assert.equal(tokyoTodayKey(now), "2026-12-18", `日本時間 ${time}`);
  }
});

test("日本時間の9時以降と、0時直前の境目", () => {
  assert.equal(tokyoTodayKey(jst("2026-12-18T09:00:00")), "2026-12-18");
  assert.equal(tokyoTodayKey(jst("2026-12-18T23:59:59")), "2026-12-18");
  assert.equal(tokyoTodayKey(jst("2026-12-19T00:00:00")), "2026-12-19");
});

test("年・月をまたぐ日本時間の0時〜9時", () => {
  assert.equal(tokyoTodayKey(jst("2027-01-01T00:30:00")), "2027-01-01");
  assert.equal(tokyoTodayKey(jst("2027-03-01T08:00:00")), "2027-03-01");
});
