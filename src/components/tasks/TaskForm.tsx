"use client";

import { useActionState } from "react";
import { createTask, updateTask, type TaskActionState } from "@/lib/supabase/task-actions";
import { CategoryPicker } from "@/components/ui/CategoryPicker";
import { MoreFields } from "@/components/ui/MoreFields";
import { DEFAULT_TASK_CATEGORY, TASK_CATEGORY_SUGGESTIONS } from "@/lib/task-categories";
import { priorityOrder, priorityShortLabel } from "@/lib/task-priority";
import type { Task } from "@/lib/supabase/types";

// 表示は日本語(高・中・低)、保存する値は今まで通りHIGH/MEDIUM/LOW。
const PRIORITY_OPTIONS = priorityOrder.map((value) => ({
  value,
  label: priorityShortLabel[value],
}));

const initialState: TaskActionState = { error: null };

const fieldClass =
  "rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20";

export interface TaskFormInitialValues {
  title?: string;
  description?: string;
  dueDate?: string;
}

export function TaskForm({
  task,
  onDone,
  initialValues,
}: {
  task?: Task;
  onDone: () => void;
  /** 作成モード(task未指定)でのみ使う初期値。AIコーチの提案などからの遷移で使う。 */
  initialValues?: TaskFormInitialValues;
}) {
  const action = task ? updateTask : createTask;
  // 保存に成功したら、その場でonDone()を呼ぶ(呼び出し元がモーダルを閉じ、完了通知を出す)。
  // 画面の再描画を待ってからuseEffectで呼ぶ方式だと、一覧が空の状態から最初の1件を
  // 追加したときなどにフォームが作り直され、onDone()が呼ばれずモーダルが残ってしまうため。
  const [state, formAction, isPending] = useActionState(
    async (prevState: typeof initialState, formData: FormData) => {
      const result = await action(prevState, formData);
      if (result.success) {
        onDone();
      }
      return result;
    },
    initialState,
  );

  // 「詳しく入力」は、編集時(入力済みの詳細を隠さないため)と、
  // AIコーチの提案などから説明・期限が入った状態で開いたときは最初から開いておく。
  const detailsOpen = Boolean(task || initialValues?.description || initialValues?.dueDate);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {task ? <input type="hidden" name="taskId" value={task.id} /> : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-xs font-medium text-muted-foreground">
          タイトル <span className="text-red-400">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          maxLength={100}
          defaultValue={task?.title ?? initialValues?.title}
          className={fieldClass}
          placeholder="例：競合3社の価格リサーチ"
        />
      </div>

      <MoreFields defaultOpen={detailsOpen}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="description" className="text-xs font-medium text-muted-foreground">
            説明
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            maxLength={500}
            defaultValue={task?.description ?? initialValues?.description ?? ""}
            className={fieldClass}
            placeholder="詳細があれば"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="priority" className="text-xs font-medium text-muted-foreground">
            優先度
          </label>
          <select
            id="priority"
            name="priority"
            defaultValue={task?.priority ?? "MEDIUM"}
            className={fieldClass}
          >
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="category" className="text-xs font-medium text-muted-foreground">
            カテゴリー
          </label>
          <CategoryPicker
            id="category"
            name="category"
            defaultValue={task?.category ?? DEFAULT_TASK_CATEGORY}
            suggestions={TASK_CATEGORY_SUGGESTIONS}
            placeholder="例：マーケティング"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="dueDate" className="text-xs font-medium text-muted-foreground">
            期限
          </label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            defaultValue={task?.due_date ?? initialValues?.dueDate ?? ""}
            className={fieldClass}
          />
        </div>
      </MoreFields>

      {state.error ? (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {isPending ? "保存中…" : task ? "変更を保存" : "タスクを追加"}
      </button>
    </form>
  );
}
