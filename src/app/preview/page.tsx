import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Check, Lightbulb, ListChecks, Sparkles, Target, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Bar } from "@/components/ui/Bar";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { SignupRequiredButton } from "@/components/preview/SignupRequiredButton";
import { formatYen } from "@/lib/finance";
import { goalStatusLabel, goalStatusTone, goalTypeLabel } from "@/lib/goal-status";
import { stageLabel, stageTone } from "@/lib/idea-stage";
import { dueUrgencyLabel, dueUrgencyTone } from "@/lib/task-due";
import { priorityLabel, priorityTone } from "@/lib/task-priority";

export const metadata: Metadata = {
  title: "機能紹介 | 起業しよ。",
  description: "「起業しよ。」でできること(AIコーチ・目標・タスク・資金・アイデアの管理)を、画面例つきで紹介します。",
};

/**
 * ログインせずに見られる機能紹介ページ(App Store審査ガイドライン5.1.1(v)対応)。
 * 画面例は実際の画面と同じ部品を使い、中身は固定の見本データにしている。
 * このページはAI APIを呼ばず、データベースの読み書きもログイン状態の確認もしない。
 */

function SampleLabel() {
  return <p className="text-[11px] font-medium text-muted-foreground">画面例(見本のデータです)</p>;
}

function FeatureSection({
  icon,
  title,
  description,
  reason,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  reason: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden>
          {icon}
        </span>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      <div className="flex flex-col gap-2 rounded-2xl border border-dashed border-border p-3">
        <SampleLabel />
        {children}
      </div>
      <SignupRequiredButton reason={reason} />
    </section>
  );
}

export default function PreviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-5 py-10 sm:px-6">
      <header className="flex flex-col gap-3">
        <Link
          href="/login"
          className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          ← ログイン画面へ戻る
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">「起業しよ。」でできること</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          アイデアを実際のビジネスに変えるための、起業・副業の支援アプリです。登録すると、ご自身の事業データをもとに、次の機能が使えます(無料)。
        </p>
      </header>

      <FeatureSection
        icon={<Sparkles className="h-4 w-4" />}
        title="AIコーチ"
        description="事業の状況(タスク・目標・売上と経費など)を踏まえて、AIが具体的なアドバイスをします。回答の中の提案は、ボタン1つでタスクに追加できます。"
        reason="この機能はあなたの目標データをもとに答えるため、登録が必要です。"
      >
        <div className="flex flex-col gap-3">
          <div className="flex justify-end">
            <p className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm text-white">
              カフェを開きたいです。まず何から始めればいいですか?
            </p>
          </div>
          <div className="flex flex-col items-start gap-2">
            <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tl-sm border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-foreground">
              {"まずは「誰に、どんなお店を届けるか」を決めましょう。\n\n・近くの競合店を3つ見て、価格と客層をメモする\n・自分の強みを1行で書いてみる\n\n次は、競合3店の価格を調べてみましょう。"}
            </p>
            <div className="max-w-[85%] rounded-xl border border-border bg-surface-muted px-3.5 py-3">
              <p className="text-sm font-semibold text-foreground">近くの競合店3つの価格を調べる</p>
              <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-white">
                + このタスクを追加
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground">
              競合の価格を調べる
            </span>
          </div>
        </div>
      </FeatureSection>

      <FeatureSection
        icon={<Target className="h-4 w-4" />}
        title="目標の管理"
        description="売上や販売件数などの目標を立てて、達成までの進み具合をバーで確認できます。"
        reason="この機能はあなたの目標データを保存して使うため、登録が必要です。"
      >
        <Card className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">開店3か月の売上</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{goalTypeLabel.revenue}</p>
            </div>
            <Badge tone={goalStatusTone.active}>{goalStatusLabel.active}</Badge>
          </div>
          <div className="flex items-center gap-3">
            <Bar value={60} max={100} />
            <span className="shrink-0 text-xs font-medium text-foreground">60%</span>
          </div>
          <p className="text-xs text-muted-foreground">
            現在 {formatYen(180000)} / 目標 {formatYen(300000)}
          </p>
        </Card>
      </FeatureSection>

      <FeatureSection
        icon={<ListChecks className="h-4 w-4" />}
        title="タスクの管理"
        description="やることを優先度・期限つきで整理できます。期限が近いものは目立つように表示されます。"
        reason="この機能はあなたのタスクを保存して使うため、登録が必要です。"
      >
        <Card className="flex flex-col gap-3">
          {[
            { title: "近くの競合店3つの価格を調べる", priority: "HIGH" as const, due: "today" as const, done: false },
            { title: "メニューの原価を計算する", priority: "MEDIUM" as const, due: "soon" as const, done: false },
            { title: "開業届について調べる", priority: "LOW" as const, due: null, done: true },
          ].map((task) => (
            <div key={task.title} className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                  task.done ? "border-primary bg-primary text-white" : "border-border"
                }`}
                aria-hidden
              >
                {task.done ? <Check className="h-3.5 w-3.5" /> : null}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <p className={`text-sm ${task.done ? "text-muted-foreground line-through" : "text-foreground"}`}>
                  {task.title}
                </p>
                {task.done ? null : (
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone={priorityTone[task.priority]}>{priorityLabel[task.priority]}</Badge>
                    {task.due ? (
                      <Badge tone={dueUrgencyTone[task.due]}>{dueUrgencyLabel[task.due]}</Badge>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          ))}
        </Card>
      </FeatureSection>

      <FeatureSection
        icon={<Wallet className="h-4 w-4" />}
        title="資金の管理(売上・経費)"
        description="売上と経費を記録すると、利益と利益率を自動で計算します。記録はCSVファイルに書き出せます。"
        reason="この機能はあなたの売上・経費の記録を保存して使うため、登録が必要です。"
      >
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="売上" value={formatYen(240000)} />
          <StatCard label="経費" value={formatYen(150000)} />
          <StatCard label="利益" value={formatYen(90000)} delta="利益率 37.5%" emphasize />
          <StatCard label="利益率" value="37.5%" />
        </div>
      </FeatureSection>

      <FeatureSection
        icon={<Lightbulb className="h-4 w-4" />}
        title="アイデアの管理"
        description="事業アイデアを、検証の段階やポテンシャル(見込みの高さ)と一緒に記録できます。"
        reason="この機能はあなたのアイデアを保存して使うため、登録が必要です。"
      >
        <Card className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold text-foreground">古民家カフェ</p>
            <Badge tone={stageTone.validating}>{stageLabel.validating}</Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className="shrink-0 text-xs text-muted-foreground">ポテンシャル</span>
            <Bar value={70} max={100} />
            <span className="shrink-0 text-xs font-medium text-foreground">70</span>
          </div>
        </Card>
      </FeatureSection>

      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5">
        <p className="text-sm font-semibold text-foreground">あなたの事業で使ってみませんか?</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          登録は無料です。メールアドレスとパスワードだけで始められます。
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/signup"
            className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            無料で登録する
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
          >
            ログイン
          </Link>
        </div>
      </section>
    </main>
  );
}
