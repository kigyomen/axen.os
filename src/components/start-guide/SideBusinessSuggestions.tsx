"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { quickAddTask } from "@/lib/supabase/task-actions";
import {
  SIDE_BUSINESS_DIFFICULTY_LABELS,
  SIDE_BUSINESS_TYPE_LABELS,
  sideBusinessTaskCategory,
  type SideBusinessIdea,
} from "@/lib/side-business-ideas";

/**
 * 事業が未定の人へ、副業の例(最大3つ)をカードで出す。
 * 「これにする」で今日の一歩を既存のタスクに追加する(quickAddTask を使うだけ)。
 * 「あとで決める」は何も保存しない。
 */
export function SideBusinessSuggestions({ ideas }: { ideas: SideBusinessIdea[] }) {
  const [deferred, setDeferred] = useState(false);

  return (
    <>
      <div className="rounded-2xl border border-border bg-surface p-6">
        <p className="text-xs font-medium text-muted-foreground">まずは小さく試してみよう</p>
        <p className="mt-1.5 text-lg font-semibold leading-relaxed text-foreground">
          こんな副業から始められます。
        </p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          答えに合いそうな例です。気になるものがあれば、今日の一歩をタスクに追加しましょう。
        </p>
      </div>

      {ideas.length > 0 ? (
        <div className="flex flex-col gap-3">
          {ideas.map((idea) => (
            <SideBusinessCard key={idea.id} idea={idea} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-border bg-surface p-5 text-sm text-muted-foreground">
          条件に合う例が見つかりませんでした。答えを変えて、もう一度試してみてください。
        </p>
      )}

      {deferred ? (
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-sm font-medium text-foreground">あとからいつでも選べます。</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            ホームの「何から始める？」から、もう一度この質問に答えられます。
          </p>
          <Link
            href="/"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-foreground"
          >
            ホームに戻る
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setDeferred(true)}
          className="rounded-xl border border-border py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
        >
          あとで決める
        </button>
      )}
    </>
  );
}

function SideBusinessCard({ idea }: { idea: SideBusinessIdea }) {
  const [isPending, startTransition] = useTransition();
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 連打で同じタスクが二重に追加されないよう、送信中・追加済みは受け付けない
  const submittingRef = useRef(false);

  function handleChoose() {
    if (submittingRef.current || added) return;
    submittingRef.current = true;
    setError(null);
    startTransition(async () => {
      // タスク名は今日の一歩と完全に同じ文にする(後で件数を数えるため)
      const result = await quickAddTask(idea.firstStep, sideBusinessTaskCategory(idea.type));
      if (result.error) {
        submittingRef.current = false;
        setError(result.error);
        return;
      }
      setAdded(true);
    });
  }

  const budgetLabel = idea.minBudgetYen === 0 ? "0円" : `${idea.minBudgetYen.toLocaleString("ja-JP")}円`;

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="text-base font-semibold text-foreground">{idea.name}</p>
      <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-medium text-muted-foreground">
        <span className="rounded-full bg-surface-muted px-2 py-0.5">
          {SIDE_BUSINESS_TYPE_LABELS[idea.type]}
        </span>
        <span className="rounded-full bg-surface-muted px-2 py-0.5">最低予算 {budgetLabel}</span>
        <span className="rounded-full bg-surface-muted px-2 py-0.5">
          難易度 {SIDE_BUSINESS_DIFFICULTY_LABELS[idea.difficulty]}
        </span>
      </div>

      <dl className="mt-3 flex flex-col gap-2 text-sm leading-relaxed">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">仕事内容</dt>
          <dd className="text-foreground">{idea.work}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">向いてる人</dt>
          <dd className="text-foreground">{idea.suitedFor}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">大変なところ</dt>
          <dd className="text-foreground">{idea.hardPart}</dd>
        </div>
        <div className="rounded-xl bg-primary/10 px-3 py-2">
          <dt className="text-xs font-medium text-muted-foreground">今日の一歩</dt>
          <dd className="font-semibold text-foreground">{idea.firstStep}</dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={handleChoose}
        disabled={isPending || added}
        className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${
          added
            ? "border border-green-500/40 bg-green-500/10 text-green-600 in-data-[theme=dark]:text-green-400"
            : "bg-primary text-white hover:opacity-90 disabled:opacity-60"
        }`}
      >
        {added ? (
          <>
            <Check className="h-4 w-4" aria-hidden />
            今日の一歩をタスクに追加しました
          </>
        ) : isPending ? (
          "追加中…"
        ) : (
          "これにする"
        )}
      </button>

      {error ? (
        <p role="alert" className="mt-2 text-xs text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}
