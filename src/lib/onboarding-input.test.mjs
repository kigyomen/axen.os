// 実行方法: node --import ./src/test-support/register-alias.mjs --test src/lib/onboarding-input.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeOnboardingDraft, encodeOnboardingDraft } from "./onboarding-input.ts";
import { getFirstStep } from "./first-step.ts";
import { CHALLENGE_OPTIONS, STARTUP_STAGE_OPTIONS } from "./onboarding-options.ts";

const base = {
  startupStage: "idea",
  businessName: "",
  businessOneLiner: "",
  businessIndustry: "",
  challenges: ["集客"],
  weeklyTime: "5_15h",
  budgetRange: "",
  goalAmount: "",
  goalPeriodMonths: "",
};
const raw = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");

test("預けた回答は、そのまま元に戻る", () => {
  const input = { ...base, businessName: "なつカフェ☕", goalAmount: "100000", goalPeriodMonths: "6" };
  assert.deepEqual(decodeOnboardingDraft(encodeOnboardingDraft(input)), input);
});

test("最大の長さの日本語でも、Cookieの上限(4KB)に収まる", () => {
  const input = {
    ...base,
    businessName: "あ".repeat(100),
    businessOneLiner: "あ".repeat(200),
    businessIndustry: "あ".repeat(50),
    challenges: [...CHALLENGE_OPTIONS],
  };
  const value = encodeOnboardingDraft(input);
  assert.ok(value.length < 3500, String(value.length));
  assert.deepEqual(decodeOnboardingDraft(value), input);
});

test("無い・壊れた・書き換えられた値は使わない", () => {
  for (const v of [
    undefined,
    "",
    "%%%",
    raw(null),
    raw([]),
    raw({ ...base, startupStage: "admin" }),
    raw({ ...base, challenges: ["知らない課題"] }),
    raw({ ...base, challenges: "集客" }),
    raw({ ...base, businessName: 1 }),
    raw({ ...base, businessName: "あ".repeat(101) }),
  ]) {
    assert.equal(decodeOnboardingDraft(v), null);
  }
});

test("アイデアがない人には、課題に関係なくアイデア探しを出す", () => {
  assert.match(getFirstStep("idea_none", ["集客"]).title, /不便/);
});

test("最初に選んだ課題に合う一歩を出す", () => {
  assert.equal(getFirstStep("idea", ["時間", "集客"]).category, "運営");
  assert.equal(getFirstStep("idea", ["その他", "集客"]).category, "営業");
  assert.ok(getFirstStep("idea", ["その他"]).title);
  assert.ok(getFirstStep("idea", ["constructor"]).title);
});

test("どの答えでも、タスク名として使える一歩が必ず1つ出る", () => {
  for (const { value } of STARTUP_STAGE_OPTIONS)
    for (const c of CHALLENGE_OPTIONS) {
      const { title, category } = getFirstStep(value, [c]);
      assert.ok(title.length > 0 && title.length <= 100 && category);
    }
});
