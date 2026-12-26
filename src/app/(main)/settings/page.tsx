import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AdBanner, AdBannerSpacer } from "@/components/capacitor/AdBanner";
import { ChangePasswordForm } from "@/components/settings/ChangePasswordForm";
import { CoachConsentSettings } from "@/components/settings/CoachConsentSettings";
import { DeleteAccountButton } from "@/components/settings/DeleteAccountButton";
import { LogoutButton } from "@/components/settings/LogoutButton";
import { NotificationSettingsForm } from "@/components/settings/NotificationSettingsForm";
import { ProfileForm } from "@/components/settings/ProfileForm";
import { ThemeToggle } from "@/components/settings/ThemeToggle";
import { OfficialLineLink } from "@/components/line/OfficialLineLink";
import { hasOfficialLine } from "@/lib/official-line";
import { getCurrentUser } from "@/lib/supabase/get-current-user";
import { getCurrentProfile } from "@/lib/supabase/profile";

export const metadata: Metadata = {
  title: "設定 | 起業しよ。",
};

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ deleteAccountError?: string }>;
}) {
  const user = await getCurrentUser();
  const { deleteAccountError } = await searchParams;

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-24 text-center">
        <p className="text-sm font-medium text-foreground">ユーザー情報を読み込めませんでした</p>
        <p className="text-sm text-muted-foreground">
          時間をおいてページを再読み込みしてください。
        </p>
      </div>
    );
  }

  const profile = await getCurrentProfile();
  const isEmailConfirmed = Boolean(user.email_confirmed_at);

  return (
    <div className="flex flex-col gap-8">
      <AdBanner />

      <section>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">設定</h2>
      </section>

      <section>
        <SectionHeader title="プロフィール" />
        <Card>
          <ProfileForm profile={profile} />
        </Card>
      </section>

      <section>
        <SectionHeader title="テーマ" />
        <Card>
          <ThemeToggle />
        </Card>
      </section>

      <section>
        <SectionHeader title="AIコーチ" />
        <Card className="flex flex-col gap-5">
          <CoachConsentSettings profile={profile} />
        </Card>
      </section>

      <section>
        <SectionHeader title="通知" />
        <Card>
          <NotificationSettingsForm profile={profile} />
        </Card>
      </section>

      <section>
        <SectionHeader title="アカウント" />
        <Card className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">メールアドレス</span>
            <span className="text-sm font-medium text-foreground">{user.email}</span>
            <div>
              {isEmailConfirmed ? (
                <Badge tone="good">メールアドレス確認済み</Badge>
              ) : (
                <Badge tone="warning">メールアドレス未確認</Badge>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
            <div>
              <p className="text-sm font-medium text-foreground">パスワード</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                定期的な変更をおすすめします。
              </p>
            </div>
            <ChangePasswordForm />
          </div>
        </Card>
      </section>

      <section>
        <SectionHeader title="セッション" />
        <Card>
          <LogoutButton />
        </Card>
      </section>

      <section>
        <SectionHeader title="アカウントの削除" />
        <Card className="flex flex-col gap-3">
          {deleteAccountError ? (
            <p role="alert" className="text-sm text-red-400">
              アカウントの削除に失敗しました。時間をおいて再度お試しください。
            </p>
          ) : null}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-foreground">アカウントを削除</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                すべてのデータが完全に削除されます。元に戻せません。
              </p>
            </div>
            <DeleteAccountButton />
          </div>
        </Card>
      </section>

      <section>
        <SectionHeader title="その他" />
        <Card className="flex flex-col gap-3">
          <Link
            href="/support"
            className="text-sm font-medium text-foreground transition-colors hover:underline"
          >
            サポート・お問い合わせ
          </Link>
          {hasOfficialLine() ? (
            <OfficialLineLink className="flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:underline">
              公式LINE（要望・困りごと）
            </OfficialLineLink>
          ) : null}
          <Link
            href="/privacy"
            className="text-sm font-medium text-foreground transition-colors hover:underline"
          >
            プライバシーポリシー
          </Link>
        </Card>
      </section>

      <AdBannerSpacer />
    </div>
  );
}
