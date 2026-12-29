import {
  BUDGET_OPTIONS,
  CHALLENGE_OPTIONS,
  GOAL_PERIOD_OPTIONS,
  MAX_GOAL_AMOUNT,
  STARTUP_STAGE_OPTIONS,
  WEEKLY_TIME_OPTIONS,
  type StartupStage,
} from "./onboarding-options";
import type { OnboardingWeeklyTime } from "./supabase/types";

/**
 * 初回の質問(/welcome)の回答の型・検証と、登録前の回答を預かるCookieの読み書き用の変換。
 * サーバー・画面の両方から使える純粋な関数だけを置く。
 */

export interface OnboardingInput {
  startupStage: string;
  businessName: string;
  businessOneLiner: string;
  businessIndustry: string;
  challenges: string[];
  weeklyTime: string;
  budgetRange: string;
  goalAmount: string;
  goalPeriodMonths: string;
}

const STARTUP_STAGE_VALUES = STARTUP_STAGE_OPTIONS.map((o) => o.value);
const WEEKLY_TIME_VALUES = WEEKLY_TIME_OPTIONS.map((o) => o.value);
const CHALLENGE_VALUES: readonly string[] = CHALLENGE_OPTIONS;
const BUDGET_VALUES: readonly string[] = BUDGET_OPTIONS;
const GOAL_PERIOD_VALUES = GOAL_PERIOD_OPTIONS.map((o) => o.value);

/** 受け取った値の形(文字列・文字列の配列)が正しいか。Cookieや画面からの値は信用しない */
export function isOnboardingInput(value: unknown): value is OnboardingInput {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    Array.isArray(v.challenges) &&
    v.challenges.every((c) => typeof c === "string") &&
    v.challenges.length <= CHALLENGE_OPTIONS.length &&
    [
      v.startupStage,
      v.businessName,
      v.businessOneLiner,
      v.businessIndustry,
      v.weeklyTime,
      v.budgetRange,
      v.goalAmount,
      v.goalPeriodMonths,
    ].every((x) => typeof x === "string")
  );
}

const MAX_NAME_LENGTH = 100;
const MAX_ONE_LINER_LENGTH = 200;
const MAX_INDUSTRY_LENGTH = 50;

export function validateOnboardingInput(input: OnboardingInput): string | null {
  if (!STARTUP_STAGE_VALUES.includes(input.startupStage as StartupStage)) {
    return "「今の起業ステージ」を選択してください。";
  }
  if (input.businessName.length > MAX_NAME_LENGTH) {
    return `事業名は${MAX_NAME_LENGTH}文字以内で入力してください。`;
  }
  if (input.businessOneLiner.length > MAX_ONE_LINER_LENGTH) {
    return `事業内容は${MAX_ONE_LINER_LENGTH}文字以内で入力してください。`;
  }
  if (input.businessIndustry.length > MAX_INDUSTRY_LENGTH) {
    return `業種は${MAX_INDUSTRY_LENGTH}文字以内で入力してください。`;
  }
  if (
    input.challenges.length === 0 ||
    !input.challenges.every((v) => CHALLENGE_VALUES.includes(v))
  ) {
    return "「今、一番の課題」を1つ以上選択してください。";
  }
  if (!WEEKLY_TIME_VALUES.includes(input.weeklyTime as OnboardingWeeklyTime)) {
    return "「起業に使える時間」を選択してください。";
  }
  if (input.budgetRange && !BUDGET_VALUES.includes(input.budgetRange)) {
    return "「初期予算」の選択内容が正しくありません。";
  }
  if (input.goalAmount) {
    const amount = Number(input.goalAmount);
    if (Number.isNaN(amount) || amount <= 0 || amount > MAX_GOAL_AMOUNT) {
      return "売上目標は正しい金額を入力してください。";
    }
    if (!GOAL_PERIOD_VALUES.includes(input.goalPeriodMonths as (typeof GOAL_PERIOD_VALUES)[number])) {
      return "売上目標の期間を選択してください。";
    }
  }
  return null;
}

/**
 * ログイン前に答えた内容を、登録が終わるまで預かるCookieの名前と期限(1日)。
 * 事業内容を含むため、期限は短くし、保存が終わったら消す。
 */
export const ONBOARDING_DRAFT_COOKIE = "onboarding_draft";
export const ONBOARDING_DRAFT_MAX_AGE = 60 * 60 * 24;

/** 回答をCookieに入れられる文字列にする(日本語でも4KBに収まるようbase64urlを使う) */
export function encodeOnboardingDraft(input: OnboardingInput): string {
  const picked: OnboardingInput = {
    startupStage: input.startupStage,
    businessName: input.businessName,
    businessOneLiner: input.businessOneLiner,
    businessIndustry: input.businessIndustry,
    challenges: input.challenges,
    weeklyTime: input.weeklyTime,
    budgetRange: input.budgetRange,
    goalAmount: input.goalAmount,
    goalPeriodMonths: input.goalPeriodMonths,
  };
  return Buffer.from(JSON.stringify(picked), "utf8").toString("base64url");
}

/** Cookieの値を回答に戻す。書き換えられている・壊れている場合はnull(最初から質問する) */
export function decodeOnboardingDraft(value: string | undefined): OnboardingInput | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (!isOnboardingInput(parsed)) return null;
    return validateOnboardingInput(parsed) === null ? parsed : null;
  } catch {
    return null;
  }
}
