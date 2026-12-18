import { ArrowRight, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type MascotEmptyStateAction =
  | { label: string; onClick: () => void; href?: never }
  | { label: string; href: string; onClick?: never };

/**
 * データが0件のときに表示する「1円坊の画像+吹き出しの一言+行動ボタン1つ」。
 * セリフは src/lib/mascot-lines.ts にまとめてあり、呼び出し側から渡す。
 *
 * - size="large": 各画面(タスク・アイデア・お金・目標)の0件表示用
 * - size="compact": ホームの各セクション用(1画面に複数並ぶため小さめ)
 * - action.onClick: その場で追加フォームを開く / action.href: 別の画面へ移動する
 *
 * 吹き出しはホームのあいさつ(MascotGreeting)と同じく、ダークモードでも白地のまま。
 * 文字色はテーマに関係なく濃い紺(#16213e)・青(#2456e8)で固定する。
 */
export function MascotEmptyState({
  message,
  action,
  size = "large",
}: {
  message: string;
  action: MascotEmptyStateAction;
  size?: "large" | "compact";
}) {
  const isLarge = size === "large";
  const imageSize = isLarge ? 88 : 56;
  const buttonClass = `flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-primary px-5 font-bold text-white transition-opacity hover:opacity-90 ${
    isLarge ? "w-full text-sm sm:w-auto sm:self-center" : "self-start text-xs"
  }`;
  const icon = action.href ? (
    <ArrowRight className="h-4 w-4" aria-hidden />
  ) : (
    <Plus className="h-4 w-4" aria-hidden />
  );

  return (
    <div
      className={`flex flex-col rounded-3xl border border-border bg-surface ${
        isLarge ? "gap-5 px-5 py-8" : "gap-3 p-4"
      }`}
    >
      {/* PCなど横に広い画面で吹き出しが伸びすぎないよう、大きい表示では幅に上限を付けて中央に置く */}
      <div className={`flex items-center gap-3 ${isLarge ? "w-full max-w-xl self-center" : ""}`}>
        {/* ダークモードでは1円坊の紺色の線が背景に溶けるため、淡い丸を後ろに敷く */}
        <div
          className="shrink-0 rounded-full in-data-[theme=dark]:bg-[#dce3f5]"
          style={{ width: imageSize, height: imageSize }}
        >
          <Image
            src="/mascot/ichienbo.svg"
            alt="1円坊"
            width={imageSize}
            height={imageSize}
            unoptimized
            style={{ width: imageSize, height: imageSize }}
          />
        </div>
        <div className="relative min-w-0 flex-1 rounded-3xl border border-border bg-white px-4 py-3 shadow-sm">
          {/* 吹き出しのしっぽ(1円坊の方を向く) */}
          <span
            className="absolute top-1/2 -left-[7px] h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-border bg-white"
            aria-hidden
          />
          <p className="text-[11px] font-bold text-[#2456e8]">1円坊</p>
          <p
            className={`mt-0.5 leading-relaxed font-bold text-[#16213e] ${
              isLarge ? "text-sm" : "text-xs"
            }`}
          >
            {message}
          </p>
        </div>
      </div>
      {action.href ? (
        <Link href={action.href} className={buttonClass}>
          {action.label}
          {icon}
        </Link>
      ) : (
        <button type="button" onClick={action.onClick} className={buttonClass}>
          {icon}
          {action.label}
        </button>
      )}
    </div>
  );
}
