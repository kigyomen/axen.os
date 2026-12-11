import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "サポート | 起業しよ。",
  description: "「起業しよ。」のお問い合わせ先・よくある質問・アカウント削除方法について説明します。",
};

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <div className="flex flex-col gap-2.5 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

export default function SupportPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-5 py-10 sm:px-6">
      <header className="flex flex-col gap-2">
        <Link
          href="/"
          className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          ← 起業しよ。 トップへ戻る
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">サポート</h1>
      </header>

      <Section title="このアプリについて">
        <p>
          「起業しよ。」は、アイデアを実際のビジネスに変えるためのAIビジネス支援アプリです。タスク・目標・財務（売上・経費）・ビジネスアイデアの管理と、AIコーチとの対話を通じて、個人事業主・スモールビジネス経営者の起業・副業をサポートします。
        </p>
      </Section>

      <Section title="運営者">
        <p>起業しよ。運営</p>
      </Section>

      <Section title="お問い合わせ先">
        <p>
          不具合の報告、操作方法に関するご質問、機能へのご要望など、本アプリに関するお問い合わせは、以下のメールアドレスまでご連絡ください。
        </p>
        <p>
          <a
            href="mailto:kigyoshiyo@gmail.com"
            className="font-medium text-foreground underline"
          >
            kigyoshiyo@gmail.com
          </a>
        </p>
        <p>
          お問い合わせの際は、ご利用の端末（iPhone・Web版など）と、発生している状況をできるだけ詳しくお知らせください。
        </p>
      </Section>

      <Section title="アカウントを削除したい場合">
        <p>
          アカウントの削除は、アプリ内の「設定」画面から行えます。「設定」画面の「アカウントの削除」セクションにある「アカウントを削除」ボタンを押すと確認画面が表示されるので、内容をご確認のうえチェックボックスにチェックを入れ、「削除する」を押してください。
        </p>
        <p>
          アカウントを削除すると、プロフィール・事業・アイデア・タスク・目標・売上/経費の記録・AI
          Coachとの会話履歴を含む、すべてのデータが直ちに完全に削除されます。この操作は取り消せません。
        </p>
      </Section>

      <Section title="返信について">
        <p>
          お問い合わせには、通常3営業日以内を目安に、メールで返信します。内容によっては、お時間をいただく場合があります。あらかじめご了承ください。
        </p>
      </Section>

      <Section title="よくある質問">
        <div className="flex flex-col gap-1">
          <h3 className="font-medium text-foreground">Q. 利用料金はかかりますか?</h3>
          <p>A. いいえ。すべての機能を無料でご利用いただけます。アプリ内課金はありません。</p>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="font-medium text-foreground">Q. パスワードを忘れてしまいました。</h3>
          <p>
            A. ログイン画面の「パスワードをお忘れの方はこちら」から、登録したメールアドレスを入力してください。パスワード再設定用のメールが届きます。
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="font-medium text-foreground">Q. AIコーチに送る情報について知りたいです。</h3>
          <p>
            A. AIコーチを初めて使うときに、送信する情報と送信先(Anthropic社のClaude API)をご説明し、同意をいただいた場合だけ送信します。同意は「設定」画面からいつでも取り消せます。詳しくは
            <Link href="/privacy" className="font-medium text-foreground underline">
              プライバシーポリシー
            </Link>
            をご覧ください。
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="font-medium text-foreground">Q. タスクの期限の通知が届きません。</h3>
          <p>
            A. 「設定」画面の「タスク・目標のリマインダー」がオンになっているか、端末の設定でこのアプリの通知が許可されているかをご確認ください。通知はアプリ版でのみ届きます(Web版では届きません)。
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="font-medium text-foreground">Q. 入力したデータは他の人に見られますか?</h3>
          <p>
            A. いいえ。入力した事業・タスク・財務などのデータは、ログインしたご本人だけが見られるように管理しています。
          </p>
        </div>
      </Section>

      <Section title="関連ページ">
        <p>
          <Link href="/privacy" className="font-medium text-foreground underline">
            プライバシーポリシー
          </Link>
        </p>
      </Section>
    </main>
  );
}
