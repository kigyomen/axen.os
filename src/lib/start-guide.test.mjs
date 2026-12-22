// 「何から始める？」の分かれ方のテスト。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildStartGuideAiPrompt,
  getSideBusinessSuggestions,
  getStartGuideRecommendation,
  isBusinessDecided,
  suggestDecisionFromBusinessStage,
} from "./start-guide.ts";

test("Q4の分かれ方: 「決まってる」だけが「今どこで止まってる？」", () => {
  assert.equal(isBusinessDecided("decided"), true);
  assert.equal(isBusinessDecided("considering"), false);
  assert.equal(isBusinessDecided("none"), false);
});

test("止まっているところごとの「やること3つ」", () => {
  assert.equal(getStartGuideRecommendation("product").headline, "アイデアを、形にする準備をしよう。");
  assert.equal(getStartGuideRecommendation("customers").headline, "最初のお客さまを迎える準備をしよう。");
  assert.equal(getStartGuideRecommendation("pricing").headline, "販売の準備を進めよう。");
  const keep = getStartGuideRecommendation("consistency");
  assert.equal(keep.headline, "小さく続ける仕組みを作ろう。");
  assert.equal(keep.steps.length, 3);
  // 今ある「Goalを作成」も残っている
  assert.ok(getStartGuideRecommendation("customers").steps.some((s) => s.goal));
});

test("事業の段階からの自動選択: 準備中・運営中だけ「決まってる」", () => {
  assert.equal(suggestDecisionFromBusinessStage("preparing"), "decided");
  assert.equal(suggestDecisionFromBusinessStage("operating"), "decided");
  assert.equal(suggestDecisionFromBusinessStage("idea"), null);
  assert.equal(suggestDecisionFromBusinessStage("paused"), null);
});

test("苦じゃないことが未選択なら副業の例は出さない", () => {
  assert.deepEqual(getSideBusinessSuggestions({ hours: "3_6h", budget: "zero", preference: null }), []);
  assert.equal(getSideBusinessSuggestions({ hours: "3_6h", budget: "zero", preference: "help" }).length, 3);
});

test("AIコーチへ渡す文に新しい答えが入る", () => {
  const prompt = buildStartGuideAiPrompt(
    { decision: "none", hours: "under_2h", budget: "zero", stuck: null, preference: "teach" },
    null,
  );
  assert.match(prompt, /事業：まだ何もない/);
  assert.match(prompt, /週に使える時間：2時間以内/);
  assert.match(prompt, /最初に使えるお金：0円/);
  assert.match(prompt, /苦じゃないこと：人に教える/);
});
