import Image from "next/image";

/**
 * ホーム上部のあいさつ。マスコット「1円坊」と白い吹き出しで出迎える。
 * 吹き出しはダークモードでも白のままにするため、文字色はテーマに関係なく
 * 濃い紺(#16213e)・青(#2456e8)で固定する(白地とのコントラスト比は14.71・5.88)。
 */
export function MascotGreeting({ businessName }: { businessName: string }) {
  return (
    <div className="flex items-center gap-3">
      {/*
        1円坊の線は濃い紺のため、ダークモードの背景では手足が見えにくい。
        ダークモードのときだけ、後ろに淡い丸を敷いて見えるようにする。
        SVGは画像最適化の対象外のため unoptimized。画面の最上部なので先読みする。
      */}
      <div className="h-[92px] w-[92px] shrink-0 rounded-full in-data-[theme=dark]:bg-[#dce3f5]">
        <Image
          src="/mascot/ichienbo.svg"
          alt="1円坊"
          width={92}
          height={92}
          unoptimized
          preload
          className="h-[92px] w-[92px]"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative rounded-3xl border border-border bg-white px-4 py-3 shadow-sm">
          {/* 吹き出しのしっぽ(1円坊の方を向く) */}
          <span
            className="absolute top-1/2 -left-[7px] h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-border bg-white"
            aria-hidden
          />
          <p className="text-[11px] font-bold text-[#2456e8]">1円坊</p>
          <p className="mt-0.5 text-sm leading-relaxed font-bold text-[#16213e]">
            おかえり。言うだけならタダ。で、今日なにやった？
          </p>
        </div>
        <p className="mt-2 truncate pl-2 text-xs text-muted-foreground">{businessName}</p>
      </div>
    </div>
  );
}
