"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Capacitor, type PluginListenerHandle } from "@capacitor/core";
import { AdMob, BannerAdPluginEvents } from "@capacitor-community/admob";
import {
  BOTTOM_NAV_CLEARANCE_DP,
  removeSettingsBannerAd,
  showSettingsBannerAd,
} from "@/lib/capacitor/admob";

/**
 * iOSで広告が表示されない原因を調べるための一時的な診断表示。
 * iOSアプリ(Capacitor)で、かつビルド時の環境変数 NEXT_PUBLIC_ADMOB_DEBUG が "1" の
 * 場合だけ、広告の読み込みの各段階と失敗理由をSettings画面に表示する。
 * 原因が分かったら削除する。Next.jsはprocess.env.NEXT_PUBLIC_*を直接参照した
 * 箇所だけをビルド時に埋め込むため、変数名は必ずリテラルで書く。
 */
const ADMOB_DEBUG_ENABLED = process.env.NEXT_PUBLIC_ADMOB_DEBUG === "1";

/** 結果が届かない場合に、その旨を表示するまでの時間。 */
const ADMOB_DEBUG_TIMEOUT_MS = 15000;

/** 診断表示に広告IDを出さないよう、ca-app-pub-で始まるIDを伏せる。 */
function maskAdIds(text: string): string {
  return text.replace(/ca-app-pub-[0-9]+[~/][0-9]+/g, "ca-app-pub-***");
}

/**
 * Settings画面専用のAdMobバナー広告。
 *
 * Capacitor.isNativePlatform()がfalseの場合(Web版)は何もしない
 * (@capacitor-community/admobはネイティブブリッジが存在しない環境では
 * 安全にno-opになるよう作られているが、ここでも明示的にガードする)。
 * アンマウント時(=Settings画面を離れる時)に必ずバナーを削除するため、
 * 他の画面に広告が残ることはない。
 */
export function AdBanner() {
  const [debugLog, setDebugLog] = useState<string[]>([]);
  // 表示中のバナーの高さ(px)。0のときは広告が出ていない(帯を出さない)。
  const [adHeight, setAdHeight] = useState(0);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    const debug = ADMOB_DEBUG_ENABLED && Capacitor.getPlatform() === "ios";
    let cancelled = false;
    let settled = false;
    const handles: PluginListenerHandle[] = [];
    const log = (message: string) => {
      if (!debug || cancelled) {
        return;
      }
      const time = new Date().toLocaleTimeString("ja-JP", { hour12: false });
      setDebugLog((prev) => [...prev, `${time} ${maskAdIds(message)}`]);
    };
    const timer = debug
      ? window.setTimeout(() => {
          if (!settled) {
            log(`${ADMOB_DEBUG_TIMEOUT_MS / 1000}秒たっても、読み込み成功・失敗のどちらの結果も届いていません`);
          }
        }, ADMOB_DEBUG_TIMEOUT_MS)
      : undefined;

    (async () => {
      handles.push(
        await AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
          settled = true;
          log("結果: 読み込み成功(bannerAdLoaded)");
        }),
        await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, (error) => {
          settled = true;
          if (!cancelled) setAdHeight(0);
          log(`結果: 読み込み失敗(bannerAdFailedToLoad) code=${error.code} message=${error.message}`);
        }),
        await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (size) => {
          // 広告が届くとバナーの枠の大きさ、失敗・非表示のときは0が届く
          if (!cancelled) setAdHeight(size.height > 0 ? Math.ceil(size.height) : 0);
          log(`サイズ: ${size.width}x${size.height}`);
        }),
      );
      if (cancelled) {
        handles.forEach((handle) => handle.remove());
        return;
      }
      await showSettingsBannerAd(debug ? log : undefined);
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      handles.forEach((handle) => handle.remove());
      removeSettingsBannerAd();
    };
  }, []);

  return (
    <>
      {adHeight > 0 ? <AdBannerBackdrop height={adHeight} /> : null}
      {ADMOB_DEBUG_ENABLED && debugLog.length > 0 ? (
        <div className="rounded-xl border border-border bg-surface-muted p-3 font-mono text-xs text-foreground">
          <p className="mb-1 font-semibold">AdMob 診断(一時的な表示)</p>
          {debugLog.map((line, index) => (
            <p key={index} className="break-all">
              {line}
            </p>
          ))}
        </div>
      ) : null}
    </>
  );
}

/**
 * バナーの後ろに敷く不透明な帯。
 *
 * バナーの枠は画面幅いっぱいだが、届いた広告が枠より小さいと中央に置かれ、
 * 左右が透明になって後ろの画面の文字が透けて見える(プラグインのバナーには
 * 背景色が無い)。そこで、バナーが出ている間だけ、バナーの位置
 * (下部メニューの上、下から BOTTOM_NAV_CLEARANCE_DP)に同じ高さ・画面幅いっぱいの
 * 帯をWeb側で敷く。バナー(ネイティブの部品)はWebの画面より手前に表示されるため、
 * 広告そのものは隠れない。
 *
 * 帯は画面の下端から敷き、下部メニュー(z-40)の後ろに回す。こうすると
 * 下部メニューとバナーのすき間も埋まり、「広告」の文字をそのすき間
 * (広告と重ならない位置)に置ける。
 */
function AdBannerBackdrop({ height }: { height: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background md:hidden"
      style={{
        height: `calc(${BOTTOM_NAV_CLEARANCE_DP}px + env(safe-area-inset-bottom) + ${height}px)`,
      }}
    >
      <span
        className="absolute left-3 text-[10px] leading-none text-muted-foreground"
        style={{ bottom: `calc(${BOTTOM_NAV_CLEARANCE_DP}px + env(safe-area-inset-bottom) - 12px)` }}
      >
        広告
      </span>
    </div>
  );
}

function subscribeNothing() {
  return () => {};
}

/**
 * 設定画面のいちばん下がバナーに隠れないようにするための余白。
 * バナーは下のメニューの上(下から約80dp)に、高さ約50〜70dpで重なって表示されるため、
 * アプリ(Capacitor)で開いたときだけ、その分の余白をページの最後に足す
 * (親の gap-8 と合わせて約80px)。
 * Web版(ブラウザ)では何も表示しない(見た目を変えない)。
 */
export function AdBannerSpacer() {
  const isNative = useSyncExternalStore(
    subscribeNothing,
    () => Capacitor.isNativePlatform(),
    () => false,
  );
  if (!isNative) {
    return null;
  }
  return <div aria-hidden className="h-12 shrink-0" />;
}
