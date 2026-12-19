"use client";

import { useSyncExternalStore } from "react";
import { OFFICIAL_LINE_DISMISSED_KEY } from "@/lib/official-line";

/*
 * ホームの公式LINE案内カードを「閉じた」ことを、この端末のlocalStorageにだけ覚えておく
 * (データベースは使わない)。案内カードと、ホーム下の小さなリンクの両方がこれを見る。
 * 保存できない環境(プライベートモード等)では、そのページを開いているあいだだけ覚えておく。
 */
const listeners = new Set<() => void>();
let dismissedInMemory = false;

function readDismissed(): boolean {
  if (dismissedInMemory) return true;
  try {
    return window.localStorage.getItem(OFFICIAL_LINE_DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 案内カードを閉じたことを記録し、見ている部品に知らせる */
export function dismissOfficialLineCard() {
  dismissedInMemory = true;
  try {
    window.localStorage.setItem(OFFICIAL_LINE_DISMISSED_KEY, "1");
  } catch {
    // 保存できなくても、このページを開いているあいだは隠す
  }
  listeners.forEach((listener) => listener());
}

/**
 * 案内カードを閉じたかどうか。
 * サーバーでの表示時は「閉じた」扱いにする(カードが一瞬出てから消えるのを防ぐ)。
 */
export function useOfficialLineCardDismissed(): boolean {
  return useSyncExternalStore(subscribe, readDismissed, () => true);
}
