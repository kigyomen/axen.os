// 設定画面のバナー広告の表示・削除の順番のテスト。
// 実行方法:
//   node --import ./src/test-support/register-alias.mjs --experimental-test-module-mocks --test src/lib/capacitor/admob.test.mjs
import { test, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";

const calls = [];
let releaseInitialize = () => {};

mock.module("@capacitor/core", {
  namedExports: {
    Capacitor: { isNativePlatform: () => true, getPlatform: () => "ios" },
  },
});
mock.module("@capacitor-community/admob", {
  namedExports: {
    BannerAdPosition: { BOTTOM_CENTER: "BOTTOM_CENTER" },
    BannerAdSize: { ADAPTIVE_BANNER: "ADAPTIVE_BANNER" },
    AdMob: {
      initialize: () =>
        new Promise((resolve) => {
          calls.push("initialize");
          releaseInitialize = resolve;
        }),
      showBanner: async () => {
        calls.push("showBanner");
      },
      removeBanner: async () => {
        calls.push("removeBanner");
      },
    },
  },
});

const { showSettingsBannerAd, removeSettingsBannerAd } = await import("./admob.ts");

beforeEach(() => {
  calls.length = 0;
});

test("初期化の途中で画面を離れたら、バナーを表示しない(他の画面に残らない)", async () => {
  const shown = showSettingsBannerAd();
  await new Promise((r) => setImmediate(r));
  const removed = removeSettingsBannerAd();
  releaseInitialize();
  await Promise.all([shown, removed]);
  assert.deepEqual(calls, ["initialize", "removeBanner"]);
});

test("ふつうに開いて離れたときは、表示してから削除する", async () => {
  await showSettingsBannerAd();
  await removeSettingsBannerAd();
  assert.deepEqual(calls, ["showBanner", "removeBanner"]);
});

test("離れてすぐ戻ったときは、最後の表示だけが残る", async () => {
  const a = showSettingsBannerAd();
  const b = removeSettingsBannerAd();
  const c = showSettingsBannerAd();
  await Promise.all([a, b, c]);
  assert.deepEqual(calls, ["removeBanner", "showBanner"]);
});
