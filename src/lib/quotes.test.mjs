// 今日の名言 quoteForDate() と名言データの単体テスト。
import { test } from "node:test";
import assert from "node:assert/strict";
import { QUOTES, quoteForDate } from "./quotes.ts";
import { tokyoTodayKey } from "./streak.ts";

test("すべての名言に本文・人物・出典が入っている", () => {
  assert.ok(QUOTES.length >= 5);
  for (const q of QUOTES) {
    assert.ok(q.text.trim(), "本文が空");
    assert.ok(q.person.trim(), `人物が空: ${q.text}`);
    assert.ok(q.source.trim(), `出典が空: ${q.text}`);
    assert.equal(typeof q.translated, "boolean");
  }
});

test("同じ日付なら同じ名言、翌日は次の名言になる", () => {
  assert.equal(quoteForDate("2026-12-19"), quoteForDate("2026-12-19"));
  const days = ["2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"];
  const picked = days.map((d) => quoteForDate(d));
  assert.equal(new Set(picked).size, QUOTES.length, "5日で5個すべてが1回ずつ出る");
  assert.equal(quoteForDate("2026-12-24"), quoteForDate("2026-12-19"), "一巡したら最初に戻る");
});

test("日本時間の日付で決まる(日本時間0時〜9時も、その日の名言になる)", () => {
  // 日本時間 12/20 0:30 = 世界標準時 12/19 15:30
  const now = new Date("2026-12-19T15:30:00Z");
  assert.equal(tokyoTodayKey(now), "2026-12-20");
  assert.equal(quoteForDate(tokyoTodayKey(now)), quoteForDate("2026-12-20"));
  // 日本時間 12/20 8:59 も同じ名言
  assert.equal(quoteForDate(tokyoTodayKey(new Date("2026-12-19T23:59:00Z"))), quoteForDate("2026-12-20"));
});

test("日付が読めないときも名言を1個返す", () => {
  assert.ok(QUOTES.includes(quoteForDate("not-a-date")));
});
