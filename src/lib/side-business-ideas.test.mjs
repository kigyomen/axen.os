// 副業の例の選び方(「何から始める？」で事業が未定の人向け)のテスト。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_SIDE_BUSINESS_IDEAS,
  SIDE_BUSINESS_IDEAS,
  pickSideBusinessIdeas,
  sideBusinessTaskCategory,
} from "./side-business-ideas.ts";

const ids = (ideas) => ideas.map((i) => i.id);

test("一覧は8つで、収入額や「稼げる」の表現を含まない", () => {
  assert.equal(SIDE_BUSINESS_IDEAS.length, 8);
  for (const idea of SIDE_BUSINESS_IDEAS) {
    const text = [idea.name, idea.work, idea.suitedFor, idea.hardPart, idea.firstStep].join("");
    assert.doesNotMatch(text, /稼|収入|月収|万円/);
  }
});

test("いつでも最大3つまで", () => {
  for (const preference of ["sell", "make", "teach", "help"]) {
    for (const hours of ["under_2h", "3_6h", "over_7h"]) {
      for (const budget of ["zero", "up_to_5000", "over_10000"]) {
        const picked = pickSideBusinessIdeas({ preference, hours, budget });
        assert.equal(picked.length, MAX_SIDE_BUSINESS_IDEAS);
        assert.equal(new Set(ids(picked)).size, picked.length);
      }
    }
  }
});

test("予算を超えるものは出さない(0円・5,000円までの人にドロップシッピングは出ない)", () => {
  for (const budget of ["zero", "up_to_5000"]) {
    for (const hours of ["under_2h", "3_6h", "over_7h"]) {
      const picked = pickSideBusinessIdeas({ preference: "sell", hours, budget });
      assert.ok(picked.every((i) => i.minBudgetYen === 0));
    }
  }
});

test("難易度「高」は週7時間以上かつ1万円以上の人だけ", () => {
  const ok = pickSideBusinessIdeas({ preference: "sell", hours: "over_7h", budget: "over_10000" });
  assert.ok(ids(ok).includes("dropshipping"));
  for (const hours of ["under_2h", "3_6h"]) {
    const picked = pickSideBusinessIdeas({ preference: "sell", hours, budget: "over_10000" });
    assert.ok(!ids(picked).includes("dropshipping"));
  }
});

test("選んだタイプを先に並べ、足りない分は他のタイプで補う", () => {
  // 教えるは1つだけなので、残り2つは他のタイプ(一覧順)
  const teach = pickSideBusinessIdeas({ preference: "teach", hours: "3_6h", budget: "zero" });
  assert.deepEqual(ids(teach), ["online_teaching", "sns_management", "short_video_editing"]);
  // 作るは3つあるので、全部作る
  const make = pickSideBusinessIdeas({ preference: "make", hours: "3_6h", budget: "zero" });
  assert.deepEqual(ids(make), ["short_video_editing", "ugc_creation", "ai_creative"]);
});

test("週2時間以内の人は「低〜中」を先に並べる", () => {
  const make = pickSideBusinessIdeas({ preference: "make", hours: "under_2h", budget: "zero" });
  assert.equal(make[0].id, "ai_creative");
  const sell = pickSideBusinessIdeas({ preference: "sell", hours: "under_2h", budget: "zero" });
  assert.deepEqual(ids(sell), ["digital_products", "handmade_goods", "ai_creative"]);
});

test("「これにする」のカテゴリーは、手伝う→営業、それ以外→商品", () => {
  assert.equal(sideBusinessTaskCategory("help"), "営業");
  assert.equal(sideBusinessTaskCategory("make"), "商品");
  assert.equal(sideBusinessTaskCategory("sell"), "商品");
  assert.equal(sideBusinessTaskCategory("teach"), "商品");
});
