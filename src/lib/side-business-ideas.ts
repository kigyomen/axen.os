import type { StartBudget, WeeklyHours } from "./start-guide";

/**
 * 「何から始める？」(/start-guide)で、事業が未定の人に出す副業の例。
 *
 * 一覧はこのファイルだけにまとめる(AIは使わない)。
 * 文章を変えたいときは「""」の中だけを書き換えてください。
 * 収入の金額や「稼げる」という表現は書かないこと。
 *
 * firstStep(今日の一歩)は「これにする」でそのままタスク名になる。
 * 後でタスクの件数を数えるため、文を変えるときは慎重に。
 */

/** 苦じゃないこと(Q4)の選択肢と同じ4タイプ */
export type SideBusinessType = "sell" | "make" | "teach" | "help";

export const SIDE_BUSINESS_TYPE_LABELS: Record<SideBusinessType, string> = {
  sell: "売る",
  make: "作る",
  teach: "教える",
  help: "手伝う",
};

/** 難易度。low_mid=低〜中、mid=中、high=高 */
export type SideBusinessDifficulty = "low_mid" | "mid" | "high";

export const SIDE_BUSINESS_DIFFICULTY_LABELS: Record<SideBusinessDifficulty, string> = {
  low_mid: "低〜中",
  mid: "中",
  high: "高",
};

export interface SideBusinessIdea {
  id: string;
  name: string;
  type: SideBusinessType;
  /** 始めるのに最低限かかるお金(円) */
  minBudgetYen: number;
  difficulty: SideBusinessDifficulty;
  /** 仕事内容 */
  work: string;
  /** 向いてる人 */
  suitedFor: string;
  /** 大変なところ */
  hardPart: string;
  /** 今日の一歩(「これにする」でこの文のままタスクに追加する) */
  firstStep: string;
}

/** ネット販売をする副業の「大変なところ」に添える注意書き */
const ONLINE_SALES_LAW_NOTE =
  "ネット販売では、法律（特定商取引法）で氏名や住所などの表示が必要になることがある。";

export const SIDE_BUSINESS_IDEAS: readonly SideBusinessIdea[] = [
  {
    id: "sns_management",
    name: "SNS運用代行",
    type: "help",
    minBudgetYen: 0,
    difficulty: "mid",
    work: "お店や個人のSNSの投稿づくり・予約投稿・反応のチェックを代わりに行う",
    suitedFor: "SNSをよく見ていて、投稿の工夫に気づける人",
    hardPart: "相手の好みに合わせる調整と、決まった日に投稿し続ける根気が要る",
    firstStep: "近所の店1つの改善点を3つ書く",
  },
  {
    id: "short_video_editing",
    name: "ショート動画編集",
    type: "make",
    minBudgetYen: 0,
    difficulty: "mid",
    work: "撮影済みの素材を短い縦型動画に切り出し、字幕や音を付ける",
    suitedFor: "スマホで動画をいじるのが好きで、細かい作業が苦じゃない人",
    hardPart: "編集アプリの操作を覚える時間と、修正の依頼への対応",
    firstStep: "30秒の見本を1本作る",
  },
  {
    id: "ugc_creation",
    name: "UGC制作",
    type: "make",
    minBudgetYen: 0,
    difficulty: "mid",
    work: "商品を使っている様子を、使う人の目線の写真や短い動画にする（UGC＝一般の人が作ったような投稿）",
    suitedFor: "顔を出さなくても、手元や声で良さを伝えるのが得意な人",
    hardPart: "明るさや音に気を配る必要があり、依頼ごとに決まりごとも違う",
    firstStep: "家にある商品の紹介動画を1本撮る",
  },
  {
    id: "ai_creative",
    name: "AI画像・資料作成代行",
    type: "make",
    minBudgetYen: 0,
    difficulty: "low_mid",
    work: "AIツールを使って、チラシ用の画像や資料のたたき台を作る",
    suitedFor: "新しいツールを試すのが好きで、見た目を整えるのが得意な人",
    hardPart:
      "AIが出したものはそのまま使えないことが多く、仕上げと確認に手間がかかる。著作権などの注意点も学ぶ必要がある",
    firstStep: "見本を1枚作る",
  },
  {
    id: "digital_products",
    name: "デジタル商品販売",
    type: "sell",
    minBudgetYen: 0,
    difficulty: "mid",
    work: "テンプレートやチェック表など、データで渡せる商品を作って販売サイトに出す",
    suitedFor: "自分用に表やメモを整えるのが好きな人",
    hardPart: `出してもすぐには見つけてもらえないので、紹介や改良を続ける必要がある。${ONLINE_SALES_LAW_NOTE}`,
    firstStep: "自分が使う表を1つ整える",
  },
  {
    id: "online_teaching",
    name: "オンライン講師・コーチ",
    type: "teach",
    minBudgetYen: 0,
    difficulty: "low_mid",
    work: "自分の得意なことを、ビデオ通話やチャットで人に教える",
    suitedFor: "人から「教えて」と言われることがある人、説明するのが好きな人",
    hardPart: "分かりやすく教えるための準備と、日程の調整",
    firstStep: "教えられることを3つ書く",
  },
  {
    id: "handmade_goods",
    name: "ハンドメイド・グッズ",
    type: "sell",
    minBudgetYen: 0,
    difficulty: "mid",
    work: "手作り品やオリジナルデザインのグッズを作り、販売サイトやイベントで売る",
    suitedFor: "ものづくりや絵を描くのが好きな人",
    hardPart: `材料・発送の手間がかかり、写真の見せ方にも工夫が要る。${ONLINE_SALES_LAW_NOTE}`,
    firstStep: "デザイン案を1つ描く",
  },
  {
    id: "dropshipping",
    name: "ドロップシッピング",
    type: "sell",
    minBudgetYen: 10000,
    difficulty: "high",
    work: "在庫を持たずにネットショップを開き、注文が入ったら仕入れ先から直接お客さんに届けてもらう",
    suitedFor: "お店づくりや数字を見るのが好きで、まとまった時間を取れる人",
    hardPart: `仕入れ先の品質や配送のトラブルに対応する必要があり、集客の費用もかかる。同じことをしている人も多い。${ONLINE_SALES_LAW_NOTE}`,
    firstStep: "競合を3つ調べる",
  },
];

/** 一度に出す副業の例の最大数 */
export const MAX_SIDE_BUSINESS_IDEAS = 3;

/** 「最初に使えるお金」(Q3)の答えごとの上限(円)。1万円以上は上限なし */
const BUDGET_LIMIT_YEN: Record<StartBudget, number> = {
  zero: 0,
  up_to_5000: 5000,
  over_10000: Number.POSITIVE_INFINITY,
};

/** 「これにする」で追加するタスクのカテゴリー(手伝う→営業、それ以外→商品) */
export function sideBusinessTaskCategory(type: SideBusinessType): string {
  return type === "help" ? "営業" : "商品";
}

/**
 * 答えに合う副業の例を、最大3つ選ぶ。
 * 1. 予算を超えるものは出さない
 * 2. 難易度「高」は、週7時間以上かつ1万円以上の人だけ
 * 3. 選んだタイプを先に並べ、足りない分は他のタイプで補う
 * 4. 週2時間以内の人は、同じタイプの中で「低〜中」を先に並べる
 * 5. それ以外は一覧の順番どおり
 */
export function pickSideBusinessIdeas(
  answers: { preference: SideBusinessType; hours: WeeklyHours; budget: StartBudget },
  ideas: readonly SideBusinessIdea[] = SIDE_BUSINESS_IDEAS,
  max: number = MAX_SIDE_BUSINESS_IDEAS,
): SideBusinessIdea[] {
  const limit = BUDGET_LIMIT_YEN[answers.budget];
  const allowHigh = answers.hours === "over_7h" && answers.budget === "over_10000";
  const preferEasy = answers.hours === "under_2h";

  return ideas
    .map((idea, index) => ({ idea, index }))
    .filter(({ idea }) => idea.minBudgetYen <= limit)
    .filter(({ idea }) => idea.difficulty !== "high" || allowHigh)
    .sort((a, b) => {
      const typeDiff =
        Number(a.idea.type !== answers.preference) - Number(b.idea.type !== answers.preference);
      if (typeDiff !== 0) return typeDiff;
      if (preferEasy) {
        const easyDiff =
          Number(a.idea.difficulty !== "low_mid") - Number(b.idea.difficulty !== "low_mid");
        if (easyDiff !== 0) return easyDiff;
      }
      return a.index - b.index;
    })
    .slice(0, max)
    .map(({ idea }) => idea);
}
