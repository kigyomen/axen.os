"use client";

import { useSyncExternalStore } from "react";
import { Capacitor } from "@capacitor/core";

/**
 * iOSアプリ(Capacitor)で表示しているかどうか。プラットフォームは表示中に変わらないため、
 * 変更通知は行わない。サーバー描画・初回のhydrationではfalse(Web版の表示)とし、
 * hydration直後にクライアントの値へ切り替わる(Reactのhydrationエラーを避けるため)。
 */
function subscribe(): () => void {
  return () => {};
}

function getIsIosApp(): boolean {
  return Capacitor.getPlatform() === "ios";
}

function getServerIsIosApp(): boolean {
  return false;
}

/**
 * App Store審査(ガイドライン2.3.10:他のプラットフォームへの言及)対策として、
 * iOSアプリ内でだけ文言を差し替える。Web版・Androidアプリでは `children` をそのまま表示し、
 * iOSアプリでは `ios` を表示する(省略時は何も表示しない)。
 */
export function PlatformText({ children, ios }: { children: React.ReactNode; ios?: React.ReactNode }) {
  const isIosApp = useSyncExternalStore(subscribe, getIsIosApp, getServerIsIosApp);
  return <>{isIosApp ? (ios ?? null) : children}</>;
}
