"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createClient } from "./server";
import { getCurrentUser } from "./get-current-user";
import { setCurrentBusinessCookie } from "./business";
import { recalcLinkedGoals } from "./goal-sync";
import type { StartupStage } from "../onboarding-options";
import {
  encodeOnboardingDraft,
  isOnboardingInput,
  ONBOARDING_DRAFT_COOKIE,
  ONBOARDING_DRAFT_MAX_AGE,
  validateOnboardingInput,
  type OnboardingInput,
} from "../onboarding-input";
import { getFirstStep } from "../first-step";
import type { BusinessStage, OnboardingWeeklyTime } from "./types";

/** 事業ステージへのマッピング。「まだアイデアがない」「アイデアがある」は
 * どちらもbusinesses.stage='idea'として保存する(区別はprofiles.needs_idea_helpで行う)。
 * 「すでに事業を開始している」「売上がある」はどちらも'operating'として保存する
 * (売上の有無は今後salesテーブルの実データに現れるため、onboarding時点で
 * 別のステージ値を新設する必要はない)。
 */
const STAGE_BY_STARTUP_STAGE: Record<StartupStage, BusinessStage> = {
  idea_none: "idea",
  idea: "idea",
  preparing: "preparing",
  operating: "operating",
  revenue: "operating",
};

function addMonthsIsoDate(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

/**
 * ログイン前に答えた内容をCookieに預けて、新規登録へ進む。
 * データベースには何も保存しない。登録・ログイン後の/welcomeがこのCookieを読み、
 * 答え直さずに続きから始められるようにする。
 */
export async function saveOnboardingDraft(
  input: OnboardingInput,
): Promise<{ error: string | null }> {
  if (!isOnboardingInput(input)) {
    return { error: "回答を読み取れませんでした。もう一度お試しください。" };
  }
  const validationError = validateOnboardingInput(input);
  if (validationError) {
    return { error: validationError };
  }

  const store = await cookies();
  store.set(ONBOARDING_DRAFT_COOKIE, encodeOnboardingDraft(input), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONBOARDING_DRAFT_MAX_AGE,
  });
  redirect("/signup");
}

/**
 * 初回オンボーディング(/welcome)で収集した回答を保存する。
 *
 * - profiles: onboarding_completed/current_challenges/weekly_available_time/
 *   initial_budget_range/needs_idea_help を更新
 * - businesses: 「まだアイデアがない」ユーザーも含め、必ず1件作成する
 *   (事業名が未入力でも自動的に仮の名前を割り当てる。後からいつでも
 *   settings/事業編集で変更できる)。以降のbusiness_ideas/tasks/goals等は
 *   全てbusiness_idを前提とする既存設計のため、ここで確実に1件作っておく。
 * - goals: 売上目標が入力されていれば、business作成直後にrevenue型のgoalを
 *   1件作成する(既存のgoal-actions.tsのcreateGoalと同じテーブル・型を利用)。
 * - tasks: 質問の最後に見せた「今日の一歩」を1件追加し、ホームの一番上に出す。
 *
 * user_idはクライアントから受け取らず、必ずgetCurrentUser()由来の値を使う。
 * 選択肢の妥当性はクライアント側の制御をバイパスされても安全なよう、
 * サーバー側でも再検証する。
 */
export async function saveOnboardingProfile(
  input: OnboardingInput,
): Promise<{ error: string | null }> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "ログインが必要です。" };
  }

  if (!isOnboardingInput(input)) {
    return { error: "回答を読み取れませんでした。もう一度お試しください。" };
  }
  const validationError = validateOnboardingInput(input);
  if (validationError) {
    return { error: validationError };
  }

  const startupStage = input.startupStage as StartupStage;
  const needsIdeaHelp = startupStage === "idea_none";

  const supabase = await createClient();

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      onboarding_completed: true,
      current_challenges: input.challenges,
      weekly_available_time: input.weeklyTime as OnboardingWeeklyTime,
      initial_budget_range: input.budgetRange || null,
      needs_idea_help: needsIdeaHelp,
    })
    .eq("id", user.id);

  if (profileError) {
    console.error("saveOnboardingProfile: profiles更新失敗", profileError);
    return {
      error:
        "保存に失敗しました。時間をおいて再度お試しください(データベースの更新が必要な場合があります)。",
    };
  }

  const trimmedName = input.businessName.trim();
  let businessName = trimmedName;
  if (!businessName) {
    const { count } = await supabase
      .from("businesses")
      .select("id", { count: "exact", head: true });
    businessName = `事業${(count ?? 0) + 1}`;
  }

  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .insert({
      user_id: user.id,
      name: businessName,
      one_liner: input.businessOneLiner.trim() || null,
      industry: input.businessIndustry.trim() || null,
      stage: STAGE_BY_STARTUP_STAGE[startupStage],
    })
    .select("id")
    .single();

  if (businessError || !business) {
    console.error("saveOnboardingProfile: businesses作成失敗", businessError);
    return { error: "事業の作成に失敗しました。時間をおいて再度お試しください。" };
  }

  await setCurrentBusinessCookie(business.id);

  const firstStep = getFirstStep(startupStage, input.challenges);
  const { error: taskError } = await supabase.from("tasks").insert({
    business_id: business.id,
    user_id: user.id,
    title: firstStep.title,
    description: null,
    due_date: null,
    priority: "MEDIUM",
    category: firstStep.category,
  });
  if (taskError) {
    // 目標と同じく、失敗しても初回設定は完了させる(ホームの「何から始める？」から決められる)。
    console.error("saveOnboardingProfile: tasks作成失敗", taskError);
  }

  if (input.goalAmount) {
    const periodMonths = Number(input.goalPeriodMonths);
    const { error: goalError } = await supabase.from("goals").insert({
      business_id: business.id,
      user_id: user.id,
      title: "売上目標",
      goal_type: "revenue",
      target_value: Number(input.goalAmount),
      current_value: 0,
      unit: "円",
      start_date: new Date().toISOString().slice(0, 10),
      target_date: addMonthsIsoDate(periodMonths),
      status: "active",
    });

    if (goalError) {
      // 目標の作成に失敗しても、オンボーディング自体は完了させる
      // (目標は後から/goalsページでいつでも作成できるベストエフォートの項目のため)。
      console.error("saveOnboardingProfile: goals作成失敗", goalError);
    } else {
      await recalcLinkedGoals(business.id);
    }
  }

  (await cookies()).delete(ONBOARDING_DRAFT_COOKIE);

  revalidatePath("/", "layout");
  redirect("/");
}
