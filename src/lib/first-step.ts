import type { StartupStage } from "./onboarding-options";

/**
 * 初回の質問(/welcome)の答えから「今日の一歩」を1つ決める(AIは使わない)。
 * 質問の最後に見せ、登録後はそのままタスクになる。
 *
 * 文章を変えたいときは、title の「""」の中だけを書き換えてください。
 * 今日中に1人で終わる大きさにすること。
 */
export interface FirstStep {
  title: string;
  category: string;
}

const FIND_IDEA: FirstStep = {
  title: "最近「不便だな」と思ったことを3つ書く",
  category: "商品",
};

const FIRST_STEP_BY_CHALLENGE: Record<string, FirstStep> = {
  アイデア: FIND_IDEA,
  集客: { title: "お客さんになりそうな人を1人決めて、声をかける", category: "営業" },
  "商品・サービス作り": {
    title: "「誰の、どんな困りごとを解決するか」を1行で書く",
    category: "商品",
  },
  売上: { title: "最初に売るものを1つ決めて、値段をつける", category: "営業" },
  資金: { title: "始めるのに必要なお金を3つ書き出す", category: "資金調達" },
  時間: { title: "今週、15分だけ作業する時間を1つ決める", category: "運営" },
  "SNS・マーケティング": {
    title: "お客さんに見てほしい投稿を1つ下書きする",
    category: "マーケティング",
  },
};

const DEFAULT_STEP: FirstStep = {
  title: "今週やることを1つだけ決める",
  category: "運営",
};

/**
 * アイデアがまだない人には、課題の答えに関係なくアイデア探しを出す。
 * それ以外の人には、最初に選んだ課題に合う一歩を出す。
 */
export function getFirstStep(stage: StartupStage | string, challenges: readonly string[]): FirstStep {
  if (stage === "idea_none") return FIND_IDEA;
  for (const challenge of challenges) {
    if (Object.hasOwn(FIRST_STEP_BY_CHALLENGE, challenge)) {
      return FIRST_STEP_BY_CHALLENGE[challenge];
    }
  }
  return DEFAULT_STEP;
}
