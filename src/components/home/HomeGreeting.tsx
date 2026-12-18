/**
 * ホーム上部のあいさつ。名前を呼ぶ文字だけを表示する。
 * - アカウントを作った日(日本時間)は「ようこそ、◯◯さん」
 * - それ以外の日は「おかえり、◯◯さん」
 * 1円坊の画像は、すぐ下の連続記録カード(StreakCard)の1体だけにするため、ここには出さない。
 * 名前(プロフィールの表示名)が未設定のときは「ようこそ」「おかえり」だけにする。
 */
export function HomeGreeting({
  displayName,
  isFirstDay = false,
}: {
  displayName: string | null;
  isFirstDay?: boolean;
}) {
  const name = displayName?.trim();
  const word = isFirstDay ? "ようこそ" : "おかえり";
  return (
    <p className="text-lg font-extrabold tracking-tight break-words text-foreground">
      {name ? `${word}、${name}さん` : word}
    </p>
  );
}
