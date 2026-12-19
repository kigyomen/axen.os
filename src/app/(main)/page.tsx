import { ArrowDownRight, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Bar } from "@/components/ui/Bar";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatCard } from "@/components/ui/StatCard";
import { HomeGreeting } from "@/components/home/HomeGreeting";
import { StartGuideCard } from "@/components/home/StartGuideCard";
import { StreakCard } from "@/components/home/StreakCard";
import { QuoteCard } from "@/components/home/QuoteCard";
import { OfficialLineCard } from "@/components/line/OfficialLineCard";
import { OfficialLineFooterLink } from "@/components/line/OfficialLineFooterLink";
import { hasOfficialLine, shouldShowOfficialLineCard } from "@/lib/official-line";
import { formatYen } from "@/lib/finance";
import { stageLabel, stageTone } from "@/lib/idea-stage";
import { priorityLabel, priorityTone } from "@/lib/task-priority";
import { getDashboardData } from "@/lib/supabase/dashboard";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { getCurrentUser } from "@/lib/supabase/get-current-user";
import { getStreak } from "@/lib/supabase/streak";
import { toTokyoDateKey, tokyoTodayKey } from "@/lib/streak";
import { calcBusinessSummary, calcGoalProgress } from "@/lib/supabase/finance";
import { MASCOT_EMPTY_LINES } from "@/lib/mascot-lines";
import { MascotEmptyState } from "@/components/mascot/MascotEmptyState";

interface RecentTransaction {
  id: string;
  kind: "sale" | "expense";
  label: string;
  category: string;
  amount: number;
  date: string;
}

export default async function DashboardPage() {
  // getCurrentProfile()はReact cache()で1リクエスト内メモ化されるため、
  // (main)/layout.tsxで既に呼ばれている分の再取得コストは発生しない。
  // 連続記録(ストリーク)はユーザー全体で1つの記録のため、事業ごとのデータとは別に読み込む。
  // 読み込みに失敗した場合はnullになり、連続記録の表示だけを出さない。
  // あいさつの名前は(main)/layout.tsxで読み込み済みのプロフィールを使う(cache()で再取得なし)。
  // ログインユーザー(アカウント作成日時を含む)もlayout.tsxで取得済みのため、cache()で再取得なし。
  const [data, streak, profile, user] = await Promise.all([
    getDashboardData(),
    getStreak(),
    getCurrentProfile(),
    getCurrentUser(),
  ]);
  // アカウントを作った日(日本時間)だけ「ようこそ」、それ以外の日は「おかえり」にする。
  // 作成日時が取れない場合は今まで通り「おかえり」。
  const createdKey = user?.created_at ? toTokyoDateKey(user.created_at) : null;
  const isFirstDay = createdKey !== null && createdKey === tokyoTodayKey();

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-24 text-center">
        <p className="text-sm font-medium text-foreground">データを読み込めませんでした</p>
        <p className="text-sm text-muted-foreground">
          時間をおいてページを再読み込みしてください。
        </p>
      </div>
    );
  }

  const { sales, expenses, openTasks, businessIdeas, activeGoals } = data;

  const { sales: salesTotal, expenses: expensesTotal, profit, margin } = calcBusinessSummary(
    sales,
    expenses,
  );
  const maxFlow = Math.max(salesTotal, expensesTotal, 1);

  // 「今日」は日本時間(Asia/Tokyo)で決める(世界標準時だと0時〜9時が前日扱いになる)。
  const todayStr = tokyoTodayKey();
  const todayTasks = openTasks.filter((t) => t.due_date === todayStr);
  const displayTasks = (todayTasks.length > 0 ? todayTasks : openTasks).slice(0, 3);

  const topTask = displayTasks[0] ?? null;

  const topIdeas = businessIdeas.slice(0, 2);

  const goal = activeGoals[0] ?? null;
  const goalProgress = goal ? calcGoalProgress(goal.current_value, goal.target_value) : 0;

  const recentTransactions: RecentTransaction[] = [
    ...sales.map((s) => ({
      id: s.id,
      kind: "sale" as const,
      label: s.label,
      category: s.category,
      amount: s.amount,
      date: s.sold_on,
    })),
    ...expenses.map((e) => ({
      id: e.id,
      kind: "expense" as const,
      label: e.label,
      category: e.category,
      amount: e.amount,
      date: e.spent_on,
    })),
  ]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, 4);

  // 行動の合計が3回以上なら公式LINEの案内カードを出す(連続記録の読み込み結果を使い回す)
  const lineCardEligible = streak ? shouldShowOfficialLineCard(streak.totalActions) : false;

  return (
    <div className="flex flex-col gap-8">
      <section className="animate-fade-in-up flex flex-col gap-3">
        <HomeGreeting displayName={profile?.display_name ?? null} isFirstDay={isFirstDay} />
        {streak ? <StreakCard streak={streak} /> : null}
        <QuoteCard />
      </section>

      {/* 行動の合計が3回以上になったら公式LINEを案内する(連続記録の読み込み結果を使い回す) */}
      {lineCardEligible ? <OfficialLineCard /> : null}

      <section className="animate-fade-in-up">
        <StartGuideCard />
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {salesTotal > 0 ? (
          <>
            <StatCard label="売上" value={formatYen(salesTotal)} />
            <StatCard
              label="利益"
              value={formatYen(profit)}
              delta={`利益率 ${margin}%`}
              deltaTone={profit >= 0 ? "good" : "critical"}
              emphasize
            />
          </>
        ) : (
          <Card
            variant="secondary"
            className="col-span-2 py-3 text-center text-xs leading-relaxed text-muted-foreground"
          >
            最初の売上が出たら、ここに売上と利益が表示されるよ
          </Card>
        )}
        {openTasks.length > 0 ? (
          <StatCard label="未完了タスク" value={String(openTasks.length)} />
        ) : (
          <EmptyStatLink label="未完了タスク" href="/tasks" lead="タスクを" tail="作る →" />
        )}
        {businessIdeas.length > 0 ? (
          <StatCard label="ビジネスアイデア" value={String(businessIdeas.length)} />
        ) : (
          <EmptyStatLink label="ビジネスアイデア" href="/ideas" lead="最初のアイデアを" tail="書く →" />
        )}
      </section>

      <section>
        <Card variant="primary" className="flex items-start gap-4">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
            aria-hidden
          >
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold text-primary">AIコーチ</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground">
              {topTask
                ? `「${topTask.title}」が今の優先タスクです。進め方に迷ったらコーチに相談してみましょう。`
                : "タスクや目標について、AIコーチに相談してみましょう。"}
            </p>
            <Link
              href="/coach"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary-dark"
            >
              コーチに相談する
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </Card>
      </section>

      <section>
        <SectionHeader title="今日やること" href="/tasks" />
        <div className="flex flex-col gap-2">
          {displayTasks.map((task) => (
            <Card
              key={task.id}
              variant={task.id === topTask?.id ? "primary" : "standard"}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{task.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{task.category}</p>
              </div>
              <Badge tone={priorityTone[task.priority]}>{priorityLabel[task.priority]}</Badge>
            </Card>
          ))}
          {displayTasks.length === 0 ? (
            <MascotEmptyState
              size="compact"
              message={MASCOT_EMPTY_LINES.homeTasks}
              action={{ label: "タスクを作る", href: "/tasks" }}
            />
          ) : null}
        </div>
      </section>

      <section>
        <SectionHeader title="ビジネスアイデア" href="/ideas" />
        <div className="flex flex-col gap-2">
          {topIdeas.map((idea) => (
            <Card key={idea.id} className="py-3">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-sm font-medium text-foreground">{idea.title}</p>
                <Badge tone={stageTone[idea.stage]}>{stageLabel[idea.stage]}</Badge>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <Bar value={idea.potential_score} max={100} />
                <span className="shrink-0 text-xs text-muted-foreground">
                  {idea.potential_score}
                </span>
              </div>
            </Card>
          ))}
          {topIdeas.length === 0 ? (
            <MascotEmptyState
              size="compact"
              message={MASCOT_EMPTY_LINES.homeIdeas}
              action={{ label: "アイデアを書く", href: "/ideas" }}
            />
          ) : null}
        </div>
      </section>

      <section>
        <SectionHeader title="収支サマリー" href="/finance" />
        <Card className="flex flex-col gap-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">売上</span>
              <span className="font-medium text-foreground">{formatYen(salesTotal)}</span>
            </div>
            <Bar value={salesTotal} max={maxFlow} tone="good" />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">経費</span>
              <span className="font-medium text-foreground">{formatYen(expensesTotal)}</span>
            </div>
            <Bar value={expensesTotal} max={maxFlow} tone="critical" />
          </div>
        </Card>
      </section>

      <section>
        <SectionHeader title="最近の取引" href="/finance" />
        <div className="flex flex-col gap-2">
          {recentTransactions.map((tx) => {
            const isSale = tx.kind === "sale";
            return (
              <Card key={`${tx.kind}-${tx.id}`} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isSale ? "bg-green-500/10" : "bg-red-500/10"
                    }`}
                  >
                    {isSale ? (
                      <ArrowUpRight className="h-4 w-4 text-green-400" aria-hidden />
                    ) : (
                      <ArrowDownRight className="h-4 w-4 text-red-400" aria-hidden />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{tx.label}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {tx.category} ・ {tx.date}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 text-sm font-semibold ${
                    isSale ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {isSale ? "+" : "-"}
                  {formatYen(tx.amount)}
                </span>
              </Card>
            );
          })}
          {recentTransactions.length === 0 ? (
            <MascotEmptyState
              size="compact"
              message={MASCOT_EMPTY_LINES.homeTransactions}
              action={{ label: "取引を記録する", href: "/finance" }}
            />
          ) : null}
        </div>
      </section>

      <section>
        <SectionHeader title="目標" href="/goals" />
        {goal ? (
          <Card className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <p className="truncate text-sm font-medium text-foreground">{goal.title}</p>
              <span className="shrink-0 text-xs font-medium text-muted-foreground">
                {goalProgress}%
              </span>
            </div>
            <Bar value={goalProgress} max={100} tone={goalProgress >= 100 ? "good" : "neutral"} />
            {goal.target_date ? (
              <p className="text-xs text-muted-foreground">期限: {goal.target_date}</p>
            ) : null}
          </Card>
        ) : (
          <MascotEmptyState
            size="compact"
            message={MASCOT_EMPTY_LINES.homeGoals}
            action={{ label: "目標を決める", href: "/goals" }}
          />
        )}
      </section>

      {/* 公式LINEへの小さな文字リンク(常に表示。上の案内カードが出ているあいだは出さない) */}
      {hasOfficialLine() ? <OfficialLineFooterLink cardEligible={lineCardEligible} /> : null}
    </div>
  );
}

/**
 * 件数が0のときに、数字の0の代わりに「最初の1件を作る」リンクを出すカード。
 * スマホ幅の狭いカードで「書/く →」のように不自然に折り返さないよう、
 * 文言を前半(lead)と折り返さない後半(tail)に分けて渡す。
 */
function EmptyStatLink({
  label,
  href,
  lead,
  tail,
}: {
  label: string;
  href: string;
  lead: string;
  tail: string;
}) {
  return (
    <Card className="flex min-w-0 flex-col gap-2">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <Link
        href={href}
        className="flex min-h-11 items-center text-sm font-bold text-primary transition-colors hover:text-primary-dark"
      >
        <span>
          {lead}
          <span className="whitespace-nowrap">{tail}</span>
        </span>
      </Link>
    </Card>
  );
}
