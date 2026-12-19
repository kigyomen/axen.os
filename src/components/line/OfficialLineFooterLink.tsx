"use client";

import { OFFICIAL_LINE_FOOTER_TEXT } from "@/lib/official-line";
import { OfficialLineLink } from "./OfficialLineLink";
import { useOfficialLineCardDismissed } from "./official-line-dismissed";

/**
 * ホームの一番下に出す、公式LINEへの小さな文字リンク(カードにしない・一円坊の画像なし)。
 * 上の案内カードが出ているあいだは、二重にならないよう出さない。
 *
 * @param cardEligible 案内カードを出す条件(行動の合計3回以上)を満たしているか。
 *   満たしていて、まだ閉じていない(=カードが出ている)ときだけ、このリンクを隠す。
 */
export function OfficialLineFooterLink({ cardEligible }: { cardEligible: boolean }) {
  const cardDismissed = useOfficialLineCardDismissed();
  if (cardEligible && !cardDismissed) return null;

  return (
    <div className="flex justify-center">
      <OfficialLineLink className="inline-flex items-center gap-1 px-2 py-2 text-xs text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline">
        {OFFICIAL_LINE_FOOTER_TEXT}
      </OfficialLineLink>
    </div>
  );
}
