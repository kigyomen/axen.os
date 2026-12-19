/**
 * ホームの「今日の名言」に出す名言集。
 *
 * 1個ごとに「本文(text)」「人物(person)」「出典(source)」を必ず入れてください。
 * 日本語に訳したものは translated: true にすると、画面に「（意訳）」と表示されます。
 * 名言を増やすときは、下の一覧の最後に { ... }, を足してください。
 */
export interface Quote {
  /** 本文 */
  text: string;
  /** 人物 */
  person: string;
  /** 出典 */
  source: string;
  /** 日本語に訳したもの(意訳)なら true */
  translated: boolean;
}

export const QUOTES: readonly Quote[] = [
  {
    text: "為せば成る 為さねば成らぬ何事も 成らぬは人の為さぬなりけり",
    person: "上杉鷹山",
    source: "家臣に示したと伝わる歌",
    translated: false,
  },
  {
    text: "点と点は、先を見てつなぐことはできない。振り返ってつなぐしかない",
    person: "スティーブ・ジョブズ",
    source: "2005年スタンフォード大学卒業式スピーチ",
    translated: true,
  },
  {
    text: "立派に言うより、立派にやるほうがいい",
    person: "ベンジャミン・フランクリン",
    source: "『貧しいリチャードの暦』1737年",
    translated: true,
  },
  {
    text: "人が欲しがるものを作れ",
    person: "ポール・グレアム",
    source: "Y Combinatorのモットー",
    translated: true,
  },
  {
    text: "最初の製品が恥ずかしくなければ、出すのが遅すぎた",
    person: "リード・ホフマン",
    source: "本人の投稿(2017年3月29日)ほか、繰り返し語っている言葉",
    translated: true,
  },
];

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 日付("YYYY-MM-DD"、日本時間の今日)から、その日の名言を1個選ぶ。
 * 同じ日付なら何度開いても同じ名言になり、日付が変わると次の名言になる。
 */
export function quoteForDate(dateKey: string, quotes: readonly Quote[] = QUOTES): Quote {
  const ms = Date.parse(`${dateKey}T00:00:00Z`);
  const day = Number.isNaN(ms) ? 0 : Math.floor(ms / DAY_MS);
  const index = ((day % quotes.length) + quotes.length) % quotes.length;
  return quotes[index];
}
