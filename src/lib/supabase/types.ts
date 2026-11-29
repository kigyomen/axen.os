/**
 * Supabaseの実テーブル構造に対応する型（supabase/migrations/001_initial_schema.sql参照）。
 * src/lib/types.ts はUIの仮データ用の型のため、こちらとは別に管理する。
 */

/** オンボーディングQ5「起業に使える時間」(週あたり)。 */
export type OnboardingWeeklyTime = "under_5h" | "5_15h" | "15_30h" | "over_30h";

/**
 * profiles.coach_character列(migration 006)の値。AIコーチのキャラクター機能は削除済みで、
 * アプリからは読み書きしない。既存データ保護のため列はDBに残しており、型も列に合わせて残す。
 */
export type CoachCharacterId = "sou" | "leo" | "gaku" | "riku";

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  onboarding_completed: boolean;
  /** オンボーディングQ3「今、一番の課題は？」で選択した項目(複数選択)。 */
  current_challenges: string[];
  weekly_available_time: OnboardingWeeklyTime | null;
  /** オンボーディングQ6「初期予算」(任意)。未回答ならnull。 */
  initial_budget_range: string | null;
  /**
   * オンボーディングQ1で「まだアイデアがない」を選んだユーザーはtrue。
   * AI Coachが初回の会話でアイデア出しを優先するかどうかの分岐に使う。
   */
  needs_idea_help: boolean;
  /** タスク/目標期限のローカル通知(Android)を有効にしているか。 */
  notifications_enabled: boolean;
  /** 通知を送る時刻("HH:MM:SS"、端末ローカル時刻)。 */
  notification_time: string;
  /** 選択中のAIコーチの性格。DB側がNOT NULL+DEFAULTのため常に値を持つ。 */
  coach_character: CoachCharacterId;
  /**
   * AI Coachの外部AIへのデータ送信に、現在有効な同意をした日時。
   * 未同意・取り消し後はnull(記録はai_coach_consent_eventsテーブル)。
   */
  ai_coach_consented_at: string | null;
  /** 同意した説明文の版。現在の版(AI_COACH_CONSENT_VERSION)と異なれば未同意扱い。 */
  ai_coach_consent_version: string | null;
  created_at: string;
  updated_at: string;
}

export type BusinessStage = "idea" | "preparing" | "operating" | "paused";

export interface Business {
  id: string;
  user_id: string;
  name: string;
  one_liner: string | null;
  industry: string | null;
  stage: BusinessStage;
  founded_on: string | null;
  created_at: string;
  updated_at: string;
}

export type IdeaStage = "draft" | "validating" | "building" | "launched";

export interface BusinessIdea {
  id: string;
  business_id: string;
  user_id: string;
  title: string;
  description: string | null;
  stage: IdeaStage;
  potential_score: number;
  created_at: string;
  updated_at: string;
}

export type TaskPriority = "HIGH" | "MEDIUM" | "LOW";
/**
 * 自由入力(supabase/migrations/003_task_category_freetext.sql)。
 * 以前はDBのtask_category enumに対応した固定6値のunion型だったが、
 * カテゴリー自由入力化に伴いstringへ変更した。
 */
export type TaskCategory = string;

export interface Task {
  id: string;
  business_id: string;
  user_id: string;
  business_idea_id: string | null;
  title: string;
  description: string | null;
  due_date: string | null;
  priority: TaskPriority;
  category: TaskCategory;
  done: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export type GoalType = "revenue" | "profit" | "sales_count" | "custom";
export type GoalStatus = "active" | "achieved" | "missed" | "paused";

export interface Goal {
  id: string;
  business_id: string;
  user_id: string;
  title: string;
  description: string | null;
  goal_type: GoalType;
  target_value: number;
  current_value: number;
  unit: string | null;
  start_date: string;
  target_date: string | null;
  status: GoalStatus;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: string;
  business_id: string;
  user_id: string;
  business_idea_id: string | null;
  label: string;
  category: string;
  customer_name: string | null;
  quantity: number;
  amount: number;
  sold_on: string;
  created_at: string;
}

export interface Expense {
  id: string;
  business_id: string;
  user_id: string;
  business_idea_id: string | null;
  label: string;
  category: string;
  vendor: string | null;
  amount: number;
  is_tax_deductible: boolean;
  spent_on: string;
  created_at: string;
}

export type CoachRole = "user" | "coach";

export interface CoachMessage {
  id: string;
  business_id: string;
  user_id: string;
  role: CoachRole;
  content: string;
  created_at: string;
}
