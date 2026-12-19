"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

/**
 * 入力フォームの「詳しく入力」。押すと中の入力欄が開く。
 * 閉じている間も入力欄は画面から隠すだけでフォームの中に残すため、
 * 初期値(例：優先度「中」、カテゴリー「その他」)は今まで通り一緒に保存される。
 */
export function MoreFields({
  defaultOpen = false,
  children,
}: {
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const regionId = useId();

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={regionId}
        className="flex items-center gap-1 self-start rounded-full py-1 text-xs font-semibold text-primary hover:opacity-80"
      >
        {open ? "詳しい入力を閉じる" : "詳しく入力"}
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>
      <div id={regionId} hidden={!open} className="flex flex-col gap-4">
        {children}
      </div>
    </div>
  );
}
