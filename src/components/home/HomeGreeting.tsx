/**
 * ホーム上部のあいさつ。「おかえり、◯◯さん」と名前を呼ぶ文字だけを表示する。
 * 1円坊の画像は、すぐ下の連続記録カード(StreakCard)の1体だけにするため、ここには出さない。
 * 名前(プロフィールの表示名)が未設定のときは「おかえり」だけにする。
 */
export function HomeGreeting({ displayName }: { displayName: string | null }) {
  const name = displayName?.trim();
  return (
    <p className="text-lg font-extrabold tracking-tight break-words text-foreground">
      {name ? `おかえり、${name}さん` : "おかえり"}
    </p>
  );
}
