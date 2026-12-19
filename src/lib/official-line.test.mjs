// 公式LINEの案内を出す条件のテスト。
import { test } from "node:test";
import assert from "node:assert/strict";
import { hasOfficialLine, shouldShowOfficialLineCard } from "./official-line.ts";

const URL = "https://lin.ee/example";

test("行動の合計が3回以上になったら案内カードを出す", () => {
  assert.equal(shouldShowOfficialLineCard(0, URL), false);
  assert.equal(shouldShowOfficialLineCard(2, URL), false);
  assert.equal(shouldShowOfficialLineCard(3, URL), true);
  assert.equal(shouldShowOfficialLineCard(50, URL), true);
});

test("URLが未設定(空)やhttps以外のときは、案内もリンクも出さない", () => {
  assert.equal(hasOfficialLine(""), false);
  assert.equal(hasOfficialLine("http://example.com"), false);
  assert.equal(shouldShowOfficialLineCard(10, ""), false);
  assert.equal(hasOfficialLine(URL), true);
});
