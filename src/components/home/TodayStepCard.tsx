import { ArrowRight } from "lucide-react";
import Link from "next/link";

/** ホームの一番上に出す「今日の一歩」。いちばん先にやるタスクを1つだけ大きく見せる。 */
export function TodayStepCard({ title }: { title: string }) {
  return (
    <div className="rounded-3xl bg-primary p-5 text-white shadow-lg shadow-primary/25 sm:p-6">
      <p className="text-sm font-semibold text-white">今日の一歩</p>
      <p className="mt-2 text-xl font-extrabold leading-snug text-white [overflow-wrap:anywhere]">
        {title}
      </p>
      <Link
        href="/tasks"
        className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 text-base font-bold text-primary transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50 sm:w-auto sm:inline-flex"
      >
        できたらタスクで完了にする
        <ArrowRight className="h-5 w-5" aria-hidden />
      </Link>
    </div>
  );
}
