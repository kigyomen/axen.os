// getStreak()(連続記録のデータ読み込み)のテスト。
// Supabaseは1回の問い合わせで最大1000件しか返さないため、1000件ずつ区切って
// 全件読めているか(1000件を超えても正しく計算できるか)を確かめる。
//
// 実行方法(Node.js 22.15以降。試験的機能 registerHooks / mock.module を使う):
//   node --import ./src/test-support/register-alias.mjs --experimental-test-module-mocks --test src/lib/supabase/streak.test.mjs
//
// 本物のSupabaseには接続しない。Supabaseクライアントは偽物に差し替える。
import { test, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";

const LIMIT = 1000; // 本物のSupabaseの既定の上限
const state = { rows: {}, errorTable: null, calls: [] };

function srcUrl(relativePath) {
  return new URL(`../../${relativePath}`, import.meta.url).href;
}

/** 本物と同じく、range()で指定した範囲のうち最大1000件だけを返す偽物の問い合わせ */
function fakeQuery(table) {
  const query = {
    select: () => query,
    not: () => query,
    order: () => query,
    range: async (from, to) => {
      state.calls.push({ table, from, to });
      if (state.errorTable === table) return { data: null, error: { code: "XX000" } };
      const all = state.rows[table] ?? [];
      const end = Math.min(to + 1, from + LIMIT);
      return { data: all.slice(from, end), error: null };
    },
  };
  return query;
}

mock.module("server-only", { namedExports: {} });
mock.module(srcUrl("lib/supabase/server.ts"), {
  namedExports: { createClient: async () => ({ from: (table) => fakeQuery(table) }) },
});

const { getStreak } = await import(srcUrl("lib/supabase/streak.ts"));

const jst = (local) => new Date(`${local}+09:00`).toISOString();
const NOW = new Date(jst("2026-12-18T12:00:00"));

beforeEach(() => {
  state.rows = {};
  state.errorTable = null;
  state.calls = [];
});

test("1000件を超えても全件を読み込んで計算する", async () => {
  // 古い日付の行動を2500件(同じ日にまとめて) + 最新の3日連続は1001件目以降にだけある
  const old = Array.from({ length: 2500 }, () => ({ created_at: jst("2026-11-01T10:00:00") }));
  state.rows.sales = [
    ...old,
    { created_at: jst("2026-12-16T10:00:00") },
    { created_at: jst("2026-12-17T10:00:00") },
    { created_at: jst("2026-12-18T10:00:00") },
  ];
  const { activity, totalActions, ...result } = await getStreak(NOW);
  assert.deepEqual(result, { current: 3, best: 3, status: "cleared" });
  // 活動カレンダーも同じ読み込み結果から作る(期間外の11/1は入らない)
  assert.equal(activity.length, 84);
  assert.equal(totalActions, 2503);
  assert.equal(activity.find((d) => d.date === "2026-12-18").count, 1);
  // salesは 0-999, 1000-1999, 2000-2999 の3回に分けて読んでいる
  const salesCalls = state.calls.filter((c) => c.table === "sales").map((c) => [c.from, c.to]);
  assert.deepEqual(salesCalls, [
    [0, 999],
    [1000, 1999],
    [2000, 2999],
  ]);
});

test("4種類の行動をユーザー全体でまとめて数える", async () => {
  state.rows.tasks = [{ completed_at: jst("2026-12-15T22:00:00") }];
  state.rows.sales = [{ created_at: jst("2026-12-16T09:00:00") }];
  state.rows.expenses = [{ created_at: jst("2026-12-17T00:30:00") }];
  state.rows.business_ideas = [{ created_at: jst("2026-12-18T07:00:00") }];
  const { activity, totalActions, ...result } = await getStreak(NOW);
  assert.deepEqual(result, { current: 4, best: 4, status: "cleared" });
  assert.deepEqual(
    ["2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"].map(
      (date) => activity.find((d) => d.date === date).count,
    ),
    [1, 1, 1, 1],
  );
  // 4種類の行動の合計(公式LINEの案内に使う)
  assert.equal(totalActions, 4);
});

test("どれか1つの読み込みに失敗したら、間違った日数を出さないようnullを返す", async () => {
  state.rows.sales = [{ created_at: jst("2026-12-18T10:00:00") }];
  state.errorTable = "tasks";
  assert.equal(await getStreak(NOW), null);
});

test("記録が0件なら0日(none)", async () => {
  const { activity, totalActions, ...result } = await getStreak(NOW);
  assert.deepEqual(result, { current: 0, best: 0, status: "none" });
  assert.ok(activity.every((d) => d.count === 0));
  assert.equal(totalActions, 0);
});
