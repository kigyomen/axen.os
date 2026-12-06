import { redirect } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const DEFAULT_NEXT_PATH = "/update-password";

/**
 * 確認メールのリンクでログインしたユーザーの profiles 行が無ければ作る
 * (src/lib/supabase/actions.ts の ensureProfileExists と同じ処理)。
 * profiles はログイン時にしか作られないため、確認メールのリンクから直接ログインした
 * ユーザーは profiles が無いまま初回設定に進み、設定完了を保存できなかった。
 * ログイン中ユーザー本人の権限(RLS: profiles_insert_own)で本人の行だけを作り、
 * 既にあれば何もしない(上書きしない)。失敗してもログイン・画面の移動は妨げず、
 * サーバーのログにエラーの種類だけを残す(メールアドレス等の個人情報は出さない)。
 * actions.ts("use server")の関数を使わないのは、ブラウザから呼べる入口を増やさないため。
 */
async function ensureOwnProfile(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string | undefined,
): Promise<void> {
  if (!userId) {
    return;
  }
  try {
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: userId }, { onConflict: "id", ignoreDuplicates: true });
    if (error) {
      console.error("auth confirm: プロフィール作成に失敗", error.code ?? "unknown");
    }
  } catch {
    console.error("auth confirm: プロフィール作成に失敗", "exception");
  }
}

/** パスワード再設定リンク(recovery)で認証した後の遷移先。nextの値に関わらず固定する。 */
const RECOVERY_PATH = "/update-password";

/** code形式で、パスワード再設定以外(会員登録の確認メール等)のリンクだった場合の既定の遷移先。 */
const CODE_FLOW_DEFAULT_PATH = "/";

/** リンクが無効・期限切れの場合の遷移先。 */
const LINK_EXPIRED_PATH = "/reset-password?error=expired";

/**
 * PKCEの検証に必要な情報(再設定を申し込んだブラウザのCookieに保存される)が
 * 見つからない場合の遷移先。申し込みとは別のブラウザ(メールアプリ内のブラウザ、
 * iPhoneアプリ等)でリンクを開いた場合に起きるため、その旨を案内する。
 */
const LINK_OTHER_BROWSER_PATH = "/reset-password?error=other_browser";

/**
 * 会員登録の確認メールのリンクを、登録とは別のブラウザで開いた場合の遷移先。
 * ?code= が届いている時点でSupabase側のメール確認は済んでいるため、
 * ログイン画面で「メールの確認は完了しました」と案内する。
 */
const SIGNUP_CONFIRMED_LOGIN_PATH = "/login?notice=email_confirmed";

/**
 * 会員登録の確認メールのリンクが、期限切れ・使用済みなどで失敗した場合の遷移先。
 * メール確認が済んでいるかは判別できないため、ログイン画面で断定しない形で案内する。
 */
const SIGNUP_LINK_FAILED_LOGIN_PATH = "/login?notice=email_link_failed";

/**
 * パスワード再設定のメールのリンクかどうか。再設定のメールの戻り先には必ず
 * next=/update-password が付く(actions.tsのredirectTo、proxy.tsの古いリンクの転送、
 * README.mdのメールテンプレート)。会員登録の確認メールには付かない。
 * 遷移先(案内する画面)を選ぶためだけに使い、認証の判定には使わない。
 */
function isPasswordRecoveryLink(rawNext: string | null, type: EmailOtpType | null): boolean {
  return rawNext === RECOVERY_PATH || type === "recovery";
}

/**
 * メール内リンクのnextクエリパラメータで許可する遷移先(完全一致)。
 * 実際に使っているのは、会員登録の確認後の"/"と、パスワード再設定後の
 * "/update-password"の2つだけ(README.mdのメールテンプレート、actions.tsのredirectTo)。
 */
const ALLOWED_NEXT_PATHS = new Set(["/", "/update-password"]);

/**
 * オープンリダイレクト対策: nextは上記の許可リストと完全一致する場合だけ使い、
 * それ以外はすべて安全なデフォルト遷移先にする。
 * 文字列の形を調べる方式だと、タブ・改行(ブラウザが無視するため"/\t/evil"が
 * "//evil"として扱われる)やバックスラッシュ等による回避を見落とすおそれがあるため、
 * 許可する値を列挙する方式にしている。
 */
function resolveSafeNextPath(rawNext: string | null): string {
  return rawNext && ALLOWED_NEXT_PATHS.has(rawNext) ? rawNext : DEFAULT_NEXT_PATH;
}

/**
 * 確認メール・パスワード再設定メール内のリンクから戻ってくるRoute Handler。
 *
 * 次の2つの形式に対応する。
 * 1. token_hash形式(メールテンプレートを書き換えた場合): 下記のverifyOtpで検証する。
 * 2. code形式(Supabase標準のメールテンプレートの場合): Supabaseのページを経由して
 *    ?code=...付きで戻ってくるため、exchangeCodeForSessionでセッションに交換する。
 *    交換にはresetPasswordForEmail/signUp時にCookieへ保存された検証用の値(PKCE)が
 *    必要なため、申し込みと同じブラウザで開いた場合のみ成功する。
 *    パスワード再設定のリンクだった場合は、必ず/update-passwordへ遷移させる。
 * code・トークンの値はログに出さない。
 *
 * signup確認(type=signup/email)・パスワード再設定(type=recovery)の両方が
 * このルートを共有する(typeによって処理を分岐する必要はない。verifyOtpは
 * type共通のAPIのため)。
 * Supabase公式のNext.js SSR向け推奨パターン(token_hash + verifyOtp)に
 * 従う。リンクのトークンをこのアプリ側で保存・管理することはせず、
 * Supabase Authへそのまま渡して検証するのみ。
 *
 * 検証に成功すると、Supabaseが正規のセッションCookieを発行する
 * (このアプリの既存のCookieベースセッション/RLSの前提をそのまま利用)。
 *
 * 対応するSupabase Dashboard側の設定(メールテンプレートでこのURLへ
 * token_hash/type/nextを渡すこと)が別途必要。必須設定値はREADME.mdの
 * 「Supabase Auth設定(本番環境)」を参照。next未指定時はDEFAULT_NEXT_PATH
 * (パスワード再設定フロー向け)にフォールバックするため、signup確認メールの
 * テンプレートでは明示的に next=/ 等を指定すること。
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const rawNext = searchParams.get("next");
  const next = resolveSafeNextPath(rawNext);
  const code = searchParams.get("code");
  const isRecoveryLink = isPasswordRecoveryLink(rawNext, type);

  if (code) {
    const supabase = await createClient();
    // 将来Supabaseがリダイレクト先にフローID(sb_flow_id)を付けるようになった場合に備え、
    // あれば渡す(無ければ従来どおり、Cookie内の最新の検証用の値が使われる)。
    const flowId = searchParams.get("sb_flow_id");
    const { data, error } = await supabase.auth.exchangeCodeForSession(
      code,
      flowId ? { flowId } : undefined,
    );
    if (!error) {
      await ensureOwnProfile(supabase, data?.user?.id);
      // パスワード再設定のリンクかどうか。@supabase/auth-jsは実行時に返しているが、
      // 型定義(AuthTokenResponse)には含まれていないため、型を補って読む。
      const { redirectType } = data as { redirectType?: string | null };
      if (redirectType === "recovery") {
        redirect(RECOVERY_PATH);
      }
      redirect(rawNext ? next : CODE_FLOW_DEFAULT_PATH);
    }
    if (error.code === "pkce_code_verifier_not_found") {
      redirect(isRecoveryLink ? LINK_OTHER_BROWSER_PATH : SIGNUP_CONFIRMED_LOGIN_PATH);
    }
    redirect(isRecoveryLink ? LINK_EXPIRED_PATH : SIGNUP_LINK_FAILED_LOGIN_PATH);
  }

  if (tokenHash && type) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      await ensureOwnProfile(supabase, data?.user?.id);
      redirect(next);
    }
    redirect(isRecoveryLink ? LINK_EXPIRED_PATH : SIGNUP_LINK_FAILED_LOGIN_PATH);
  }

  // Supabaseがリンクの期限切れ等を ?error= 付きで返した場合。会員登録の確認メールなら
  // ログイン画面に案内する(それ以外は従来どおり)。
  if (!isRecoveryLink && (searchParams.has("error") || searchParams.has("error_code"))) {
    redirect(SIGNUP_LINK_FAILED_LOGIN_PATH);
  }

  redirect(LINK_EXPIRED_PATH);
}
