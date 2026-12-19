import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { OFFICIAL_LINE_URL } from "@/lib/official-line";

/**
 * 公式LINEへのリンク。アプリの中ではなく、LINEアプリ(入っていなければブラウザ)で開く。
 *
 * - ブラウザ: target="_blank" で新しいタブに開く
 * - iPhone/Androidアプリ(Capacitor): アプリのURL(server.url)以外へのリンクは、
 *   Capacitorが端末に渡して開く(iOSは UIApplication.open、Androidは外部アプリの起動)。
 *   LINEのURLはLINEアプリに対応しているため、LINEアプリが入っていればそちらで開く。
 */
export function OfficialLineLink({
  className,
  onClick,
  children,
}: {
  className?: string;
  /** 押したときに追加でしたい処理(リンクはそのまま開く) */
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <a
      href={OFFICIAL_LINE_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={className}
    >
      {children}
      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span className="sr-only">（LINEアプリで開きます）</span>
    </a>
  );
}
