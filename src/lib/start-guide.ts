import type { BusinessStage, GoalType } from "./supabase/types";
import {
  pickSideBusinessIdeas,
  type SideBusinessIdea,
  type SideBusinessType,
} from "./side-business-ideas";

/**
 * 「何から始める？」診断(ホーム画面 → /start-guide)の質問・回答・提案ロジック。
 * UIから独立した純粋な関数群にして、単体テストしやすくしている。
 *
 * 質問は4つ。Q4だけQ1の答えで分かれる。
 * - Q1 事業は決まってる？
 * - Q2 週にどれくらい使える？
 * - Q3 最初に使えるお金は？
 * - Q4 決まってる → 今どこで止まってる？ / それ以外 → どれなら苦じゃない？
 * 答えはどこにも保存しない(結果を画面に出すだけ)。
 */

export type BusinessDecision = "decided" | "considering" | "none";
export type WeeklyHours = "under_2h" | "3_6h" | "over_7h";
export type StartBudget = "zero" | "up_to_5000" | "over_10000";
export type StuckPoint = "product" | "customers" | "pricing" | "consistency";

export interface StartGuideAnswers {
  decision: BusinessDecision;
  hours: WeeklyHours;
  budget: StartBudget;
  /** Q4(事業が決まってる人): 今どこで止まってる？ */
  stuck: StuckPoint | null;
  /** Q4(それ以外の人): どれなら苦じゃない？ */
  preference: SideBusinessType | null;
}

export const DECISION_OPTIONS: { value: BusinessDecision; label: string }[] = [
  { value: "decided", label: "決まってる" },
  { value: "considering", label: "候補はあるけど迷ってる" },
  { value: "none", label: "まだ何もない" },
];

export const WEEKLY_HOURS_OPTIONS: { value: WeeklyHours; label: string }[] = [
  { value: "under_2h", label: "2時間以内" },
  { value: "3_6h", label: "3〜6時間" },
  { value: "over_7h", label: "7時間以上" },
];

export const BUDGET_OPTIONS: { value: StartBudget; label: string }[] = [
  { value: "zero", label: "0円" },
  { value: "up_to_5000", label: "5,000円まで" },
  { value: "over_10000", label: "1万円以上" },
];

export const STUCK_OPTIONS: { value: StuckPoint; label: string }[] = [
  { value: "product", label: "商品作り" },
  { value: "customers", label: "お客さん探し" },
  { value: "pricing", label: "値段決め" },
  { value: "consistency", label: "続かない" },
];

export const PREFERENCE_OPTIONS: { value: SideBusinessType; label: string }[] = [
  { value: "sell", label: "物を売る" },
  { value: "make", label: "何か作る" },
  { value: "teach", label: "人に教える" },
  { value: "help", label: "人を手伝う" },
];

/** Q1が「決まってる」なら、Q4は「今どこで止まってる？」になる */
export function isBusinessDecided(decision: BusinessDecision): boolean {
  return decision === "decided";
}

export interface StartGuideStep {
  icon: string;
  title: string;
  /** Taskへ追加する際のタイトル・カテゴリー(既存のtasksテーブルの列にそのまま対応) */
  taskTitle: string;
  taskCategory: string;
  /** 指定がある場合のみ「Goalを作成」ボタンを表示する */
  goal?: {
    title: string;
    goalType: GoalType;
    unit: string;
    targetValue?: number;
  };
}

export interface StartGuideRecommendation {
  category: string;
  headline: string;
  steps: StartGuideStep[];
}

const HAS_IDEA: StartGuideRecommendation = {
  category: "has_idea",
  headline: "アイデアを、形にする準備をしよう。",
  steps: [
    {
      icon: "🎯",
      title: "誰のための事業か決める",
      taskTitle: "ターゲット(誰のための事業か)を決める",
      taskCategory: "商品",
    },
    {
      icon: "🔍",
      title: "似たサービス(競合)を調べる",
      taskTitle: "競合を3社調べる",
      taskCategory: "商品",
    },
    {
      icon: "📦",
      title: "商品・サービスの内容を決める",
      taskTitle: "商品・サービスの内容を決める",
      taskCategory: "商品",
    },
  ],
};

const HAS_PRODUCT: StartGuideRecommendation = {
  category: "has_product",
  headline: "販売の準備を進めよう。",
  steps: [
    {
      icon: "💰",
      title: "価格を決める",
      taskTitle: "商品・サービスの価格を決める",
      taskCategory: "商品",
    },
    {
      icon: "🧮",
      title: "原価・利益を確認する",
      taskTitle: "原価と利益を計算する",
      taskCategory: "商品",
    },
    {
      icon: "🛒",
      title: "販売方法を決める",
      taskTitle: "販売方法(どこで・どうやって売るか)を決める",
      taskCategory: "営業",
    },
  ],
};

const SELLING: StartGuideRecommendation = {
  category: "selling",
  headline: "最初のお客さまを迎える準備をしよう。",
  steps: [
    {
      icon: "🛍️",
      title: "販売ページを作る",
      taskTitle: "販売ページ(SNS投稿でも可)を作る",
      taskCategory: "マーケティング",
    },
    {
      icon: "📱",
      title: "SNSを準備する",
      taskTitle: "SNSアカウントを準備する",
      taskCategory: "マーケティング",
    },
    {
      icon: "🤝",
      title: "最初のお客さまを獲得する",
      taskTitle: "最初のお客さまを探して声をかける",
      taskCategory: "営業",
      goal: {
        title: "最初の10人のお客さまを獲得する",
        goalType: "sales_count",
        unit: "件",
        targetValue: 10,
      },
    },
  ],
};

const KEEP_GOING: StartGuideRecommendation = {
  category: "keep_going",
  headline: "小さく続ける仕組みを作ろう。",
  steps: [
    {
      icon: "📅",
      title: "作業する時間を週の予定に入れる",
      taskTitle: "作業する時間を週の予定に入れる",
      taskCategory: "運営",
    },
    {
      icon: "⏱️",
      title: "1回15分でできる作業に分ける",
      taskTitle: "1回15分でできる作業に分ける",
      taskCategory: "運営",
    },
    {
      icon: "1️⃣",
      title: "今週やることを1つだけ決める",
      taskTitle: "今週やることを1つだけ決める",
      taskCategory: "運営",
    },
  ],
};

/** 事業が決まってる人へ、Q4「今どこで止まってる？」の答えに合わせた「やること3つ」を返す。 */
export function getStartGuideRecommendation(stuck: StuckPoint): StartGuideRecommendation {
  switch (stuck) {
    case "product":
      return HAS_IDEA;
    case "customers":
      return SELLING;
    case "pricing":
      return HAS_PRODUCT;
    case "consistency":
      return KEEP_GOING;
  }
}

/** 事業が未定の人へ、答えに合う副業の例を最大3つ返す(一覧と選び方は side-business-ideas.ts)。 */
export function getSideBusinessSuggestions(
  answers: Pick<StartGuideAnswers, "hours" | "budget" | "preference">,
): SideBusinessIdea[] {
  if (!answers.preference) return [];
  return pickSideBusinessIdeas({
    preference: answers.preference,
    hours: answers.hours,
    budget: answers.budget,
  });
}

/**
 * 既存のオンボーディングで選んだ事業ステージから、Q1の初期選択を推測する。
 * 「準備中」「運営中」なら「決まってる」を選んでおく(画面で変更できる)。それ以外は選ばない。
 */
export function suggestDecisionFromBusinessStage(stage: BusinessStage): BusinessDecision | null {
  switch (stage) {
    case "preparing":
    case "operating":
      return "decided";
    case "idea":
    case "paused":
      return null;
  }
}

function labelOf<T extends string>(options: { value: T; label: string }[], value: T | null): string {
  return options.find((o) => o.value === value)?.label ?? "";
}

/** AIコーチへの相談導線(/coach)に渡す、質問への回答を要約したプロンプト文を組み立てる。 */
export function buildStartGuideAiPrompt(
  answers: StartGuideAnswers,
  industry: string | null,
): string {
  const industryLine = industry ? `業種：${industry}\n` : "";
  const branchLine = isBusinessDecided(answers.decision)
    ? `今止まっているところ：${labelOf(STUCK_OPTIONS, answers.stuck)}\n`
    : `苦じゃないこと：${labelOf(PREFERENCE_OPTIONS, answers.preference)}\n`;

  return (
    `${industryLine}事業：${labelOf(DECISION_OPTIONS, answers.decision)}\n` +
    `週に使える時間：${labelOf(WEEKLY_HOURS_OPTIONS, answers.hours)}\n` +
    `最初に使えるお金：${labelOf(BUDGET_OPTIONS, answers.budget)}\n` +
    branchLine +
    `\nこれを踏まえて、今すぐやるべきことを具体的な行動レベルで3つ教えてください。`
  );
}
