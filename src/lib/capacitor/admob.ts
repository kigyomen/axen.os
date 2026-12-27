import { Capacitor } from "@capacitor/core";
import { AdMob, BannerAdPosition, BannerAdSize } from "@capacitor-community/admob";

type AdPlatform = "android" | "ios";

/**
 * Google公式のテスト用バナー広告ユニットID。AndroidとiOSで値が異なる
 * (https://developers.google.com/admob/android/test-ads,
 *  https://developers.google.com/admob/ios/test-ads)。
 * 本番の広告ユニットIDが未設定の間は常にこの値へフォールバックし、
 * 開発・テスト中に誤って本番広告を表示してしまうことを防ぐ。
 */
const TEST_BANNER_AD_UNIT_IDS: Record<AdPlatform, string> = {
  android: "ca-app-pub-3940256099942544/6300978111",
  ios: "ca-app-pub-3940256099942544/2934735716",
};

/**
 * 本番の広告ユニットID。NEXT_PUBLIC_ADMOB_BANNER_AD_UNIT_IDはAndroid版、
 * NEXT_PUBLIC_ADMOB_IOS_BANNER_AD_UNIT_IDはiOS版の値(AdMobでは
 * プラットフォームごとに別のIDが発行される)。
 * Next.jsはprocess.env.NEXT_PUBLIC_*を直接参照した箇所だけをビルド時に
 * 埋め込むため、変数名は必ずリテラルで書く。
 */
const CONFIGURED_BANNER_AD_UNIT_IDS: Record<AdPlatform, string | undefined> = {
  android: process.env.NEXT_PUBLIC_ADMOB_BANNER_AD_UNIT_ID,
  ios: process.env.NEXT_PUBLIC_ADMOB_IOS_BANNER_AD_UNIT_ID,
};

/**
 * 実行中のプラットフォームに対応するバナー広告IDを返す。
 * 本番の広告ユニットIDが設定されていない間は、常にテストリクエストとして扱う
 * (isTesting: true)。本番IDを設定して初めてisTesting: falseになる。
 * Android/iOS以外(Web版)ではnullを返す。
 */
function resolveBannerAd(): { adId: string; isTesting: boolean } | null {
  const platform = Capacitor.getPlatform();
  if (platform !== "android" && platform !== "ios") {
    return null;
  }

  const configuredAdUnitId = CONFIGURED_BANNER_AD_UNIT_IDS[platform];
  return {
    adId: configuredAdUnitId || TEST_BANNER_AD_UNIT_IDS[platform],
    isTesting: !configuredAdUnitId,
  };
}

/**
 * BottomNav(src/components/layout/BottomNav.tsx)の実際の高さ
 * (アイコン20dp + gap 4dp + ラベル行 約14dp + 上下padding 20dp + border 1dp ≒ 59dp)に、
 * 端末のジェスチャーナビゲーション等のsafe area(env(safe-area-inset-bottom)、
 * 端末により0〜34dp程度)を踏まえた余裕を加えた固定値。バナー(ネイティブ側の
 * 別レイヤーのView)がBottomNavのタップ領域に重ならないようにするためのもので、
 * 全端末での完全な一致を保証するものではない(Android・iOS実機での確認を推奨)。
 */
export const BOTTOM_NAV_CLEARANCE_DP = 80;

let initializePromise: Promise<void> | null = null;

function ensureInitialized(): Promise<void> {
  if (!initializePromise) {
    initializePromise = AdMob.initialize().catch((err) => {
      // 失敗時は次回呼び出しで再試行できるようキャッシュをリセットする。
      initializePromise = null;
      throw err;
    });
  }
  return initializePromise;
}

/**
 * バナーの表示・削除の順番を守るための仕組み。
 *
 * 設定画面をすぐ離れると、初期化(initialize)の途中で削除(removeBanner)が先に
 * 終わり、その後で表示(showBanner)が実行されて、バナーが他の画面に残ることがあった。
 * - 表示・削除の処理を1列に並べ、前の処理が終わってから次を実行する
 * - 表示を頼むたびに番号(bannerSession)を進め、削除を頼んだら番号を進めて
 *   それより前の表示依頼を無効にする(無効になった表示は実行しない)
 */
let bannerSession = 0;
let bannerQueue: Promise<void> = Promise.resolve();

function enqueueBannerTask(task: () => Promise<void>): Promise<void> {
  bannerQueue = bannerQueue.then(task, task);
  return bannerQueue;
}

/**
 * Settings画面専用のバナー広告を表示する。
 * Capacitor.isNativePlatform()がfalseの場合(Web版)は何もしない。
 *
 * onDebugは、広告が表示されない原因を調べるための一時的な診断表示
 * (AdBanner.tsx)用。各段階と失敗理由を渡す(広告IDそのものは渡さない)。
 */
export async function showSettingsBannerAd(onDebug?: (message: string) => void): Promise<void> {
  const bannerAd = Capacitor.isNativePlatform() ? resolveBannerAd() : null;
  if (!bannerAd) {
    return;
  }

  const session = ++bannerSession;
  return enqueueBannerTask(async () => {
    // 実行する前に設定画面を離れていたら(削除を頼まれていたら)表示しない
    if (session !== bannerSession) {
      return;
    }
    try {
      onDebug?.("initialize: 開始");
      await ensureInitialized();
      if (session !== bannerSession) {
        onDebug?.("initialize: 完了(画面を離れたため表示しません)");
        return;
      }
      onDebug?.(
        `showBanner: 呼び出し(isTesting=${bannerAd.isTesting}、本番の広告ユニットID=${bannerAd.isTesting ? "未設定" : "設定あり"})`,
      );
      await AdMob.showBanner({
        adId: bannerAd.adId,
        isTesting: bannerAd.isTesting,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: BOTTOM_NAV_CLEARANCE_DP,
      });
      onDebug?.("showBanner: 完了(広告の読み込み結果を待っています)");
    } catch (err) {
      console.error("showSettingsBannerAd failed", err);
      onDebug?.(`エラー: ${err instanceof Error ? err.message : String(err)}`);
    }
  });
}

/** Settings画面を離れる際にバナーを完全に取り除く(他画面に広告を残さない)。 */
export async function removeSettingsBannerAd(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  // まだ実行されていない表示依頼を無効にしてから、表示の処理が終わるのを待って削除する
  bannerSession++;
  return enqueueBannerTask(async () => {
    try {
      await AdMob.removeBanner();
    } catch (err) {
      console.error("removeSettingsBannerAd failed", err);
    }
  });
}
