import Link from "next/link";
import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "ログイン | 起業しよ。",
};

/**
 * 会員登録の確認メールのリンクから案内されたときの表示(src/app/auth/confirm/route.ts)。
 * 想定した値以外(URLを書き換えられた場合等)は無視し、何も表示しない。
 */
const NOTICE_MESSAGES: Record<string, string> = {
  email_confirmed: "メールの確認は完了しました。ログインして始めましょう。",
  email_link_failed:
    "メールの確認が済んでいる場合は、ログインできます。ログインできないときは、もう一度登録してください。",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  const noticeMessage = notice && Object.hasOwn(NOTICE_MESSAGES, notice) ? NOTICE_MESSAGES[notice] : null;

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <AuthCard
        subtitle="アカウントにログイン"
        footer={
          <>
            アカウントをお持ちでないですか？{" "}
            <Link href="/signup" className="font-medium text-foreground hover:underline">
              アカウントを作る
            </Link>
          </>
        }
      >
        {noticeMessage ? (
          <p
            role="status"
            className="mb-4 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm leading-relaxed text-green-400"
          >
            {noticeMessage}
          </p>
        ) : null}
        <LoginForm />
        <Link
          href="/preview"
          className="mt-4 block w-full rounded-xl border border-border bg-surface py-2.5 text-center text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
        >
          ログインせずに見てみる
        </Link>
      </AuthCard>
    </main>
  );
}
