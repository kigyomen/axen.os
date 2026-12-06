"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signup, type AuthActionState } from "@/lib/supabase/actions";

const initialState: AuthActionState = { error: null };

// 入力欄の文字は16px(text-base)にする。iOSは16px未満の入力欄にフォーカスすると
// 画面を自動で拡大するため(行の高さは従来と同じ20pxに固定し、入力欄の高さは変えない)。
export function SignupForm() {
  const [state, formAction, isPending] = useActionState(signup, initialState);
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  const passwordMismatch = passwordConfirm.length > 0 && password !== passwordConfirm;

  if (state.success) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex flex-col items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-4 text-center">
          <p className="text-sm leading-relaxed text-green-400">{state.success}</p>
        </div>
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-xs leading-relaxed text-muted-foreground">
          <li>メールが届かないときは、迷惑メールフォルダも確認してください。</li>
          <li>メールのリンクを押したあとは、ログイン画面からログインできます。</li>
        </ul>
        <Link
          href="/login"
          className="w-full rounded-xl border border-border bg-surface py-2.5 text-center text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
        >
          ログイン画面へ
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-xs font-medium text-muted-foreground">
          メールアドレス
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-base/5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="you@example.com"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-xs font-medium text-muted-foreground">
          パスワード
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-base/5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="6文字以上"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="passwordConfirm" className="text-xs font-medium text-muted-foreground">
          パスワード確認
        </label>
        <input
          id="passwordConfirm"
          name="passwordConfirm"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          className="rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-base/5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="もう一度入力"
        />
        {passwordMismatch ? (
          <p className="text-xs text-red-400">パスワードが一致しません。</p>
        ) : null}
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending || passwordMismatch}
        className="mt-2 w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {isPending ? "登録中…" : "アカウントを作成"}
      </button>
    </form>
  );
}
