import type { TimeOfDay } from "../utils/time";

export type SeasonKey = "spring" | "summer" | "autumn" | "winter";

export interface BottleLetter {
  id: string;
  title: string;
  message: string;
  sender: string;
  season: SeasonKey;
  timeOfDay: TimeOfDay;
  source: "gemini" | "curated" | "self";
  createdAt?: string;
  dateLabel?: string;
}

export interface SeasonStampMeta {
  label: string;
  kanji: string;
  motif: string;
  accentColor: string;
  badgeBg: string;
}

export const SEASON_STAMPS: Record<SeasonKey, SeasonStampMeta> = {
  spring: {
    label: "春の便り",
    kanji: "春",
    motif: "桜",
    accentColor: "#d97a96",
    badgeBg: "rgba(217, 122, 150, 0.14)",
  },
  summer: {
    label: "夏の便り",
    kanji: "夏",
    motif: "青葉",
    accentColor: "#4a9d8c",
    badgeBg: "rgba(74, 157, 140, 0.14)",
  },
  autumn: {
    label: "秋の便り",
    kanji: "秋",
    motif: "紅葉",
    accentColor: "#c4743c",
    badgeBg: "rgba(196, 116, 60, 0.14)",
  },
  winter: {
    label: "冬の便り",
    kanji: "冬",
    motif: "雪華",
    accentColor: "#5a89a8",
    badgeBg: "rgba(90, 137, 168, 0.14)",
  },
};

export const WRITING_PROMPTS: readonly string[] = [
  "今日、心に残った小さな景色",
  "季節の変わり目に思うこと",
  "未来の自分へそっと残す言葉",
  "誰かの今日が穏やかでありますように",
] as const;

export const CURATED_LETTERS: readonly BottleLetter[] = [
  // Spring
  {
    id: "curated-spring-morning-1",
    title: "花曇りの岸辺から",
    message: "水面をすべる花びらは、急ぐことを知らないようです。\n今日のあなたの一歩も、風に任せるくらいでちょうどいいのかもしれません。",
    sender: "川辺の絵描き",
    season: "spring",
    timeOfDay: "morning",
    source: "curated",
  },
  {
    id: "curated-spring-afternoon-1",
    title: "うららかな午後に",
    message: "日時計の影が少しずつ伸びていくのを眺めていました。\n何かを成し遂げなくても、こうして光を浴びていられる午後が好きです。",
    sender: "木漏れ日のベンチより",
    season: "spring",
    timeOfDay: "afternoon",
    source: "curated",
  },
  {
    id: "curated-spring-evening-1",
    title: "薄紅の夕凪",
    message: "夕暮れの風が少しだけ甘く匂います。\n今日うまくいったことも、そうでなかったことも、そっと水面に浮かべて深呼吸を。",
    sender: "遠い入江の灯台守",
    season: "spring",
    timeOfDay: "evening",
    source: "curated",
  },
  {
    id: "curated-spring-night-1",
    title: "朧月と小瓶",
    message: "夜の水面に映る星は、昼の桜よりも静かに瞬いています。\nどうか今夜は、肩の力を抜いて柔らかな夢を見られますように。",
    sender: "夜釣りの詩人",
    season: "spring",
    timeOfDay: "night",
    source: "curated",
  },

  // Summer
  {
    id: "curated-summer-morning-1",
    title: "朝露の蓮の葉より",
    message: "大きな蓮の葉の上で、朝の雫がころころと転がっています。\n暑さが本格的になる前の、澄んだ空気をこの小瓶に閉じ込めました。",
    sender: "池畔の観測者",
    season: "summer",
    timeOfDay: "morning",
    source: "curated",
  },
  {
    id: "curated-summer-afternoon-1",
    title: "木陰のひと休み",
    message: "強い日差しの中でも、水底の魚たちは涼しげに揺れています。\n無理に急がず、冷たい飲み物を片手に少しだけ立ち止まりませんか。",
    sender: "涼風を探す旅人",
    season: "summer",
    timeOfDay: "afternoon",
    source: "curated",
  },
  {
    id: "curated-summer-evening-1",
    title: "夕涼みの風鈴",
    message: "西日が水面を金色に染めて、ようやく頬に触れる風が和らぎました。\n1日の終わりに聴く水音は、どんな音楽よりも優しい気がします。",
    sender: "夏の縁側より",
    season: "summer",
    timeOfDay: "evening",
    source: "curated",
  },
  {
    id: "curated-summer-night-1",
    title: "星月夜の漂流",
    message: "夜のビオトープは、昼間とは別の生きものみたいに静かです。\n遠くの星が水面に降りてくるのを眺めながら、静かな夜をどうぞ。",
    sender: "天の川の渡し守",
    season: "summer",
    timeOfDay: "night",
    source: "curated",
  },

  // Autumn
  {
    id: "curated-autumn-morning-1",
    title: "澄みわたる朝の気配",
    message: "少しひんやりした朝の空気に、遠くの景色までくっきり見えます。\n今日という1日が、あなたにとって心地よい速度で進みますように。",
    sender: "渡り鳥を見送る人",
    season: "autumn",
    timeOfDay: "morning",
    source: "curated",
  },
  {
    id: "curated-autumn-afternoon-1",
    title: "落ち葉の舟に乗せて",
    message: "赤い葉が一枚、小瓶と並んでゆっくり流れていきました。\n季節が変わるように、いま抱えている迷いも少しずつ形を変えていくはずです。",
    sender: "森の古本屋",
    season: "autumn",
    timeOfDay: "afternoon",
    source: "curated",
  },
  {
    id: "curated-autumn-evening-1",
    title: "茜色の水鏡",
    message: "秋の夕暮れはあっという間ですが、その短い茜色が何より綺麗です。\n今日もおつかれさまでした。温かいお茶でも淹れて、ゆっくりしてください。",
    sender: "夕暮れの散歩者",
    season: "autumn",
    timeOfDay: "evening",
    source: "curated",
  },
  {
    id: "curated-autumn-night-1",
    title: "長い夜の余白に",
    message: "虫の声も遠のいて、聞こえるのは水面のさざ波だけ。\n誰にも急かされないこの時間が、あなたの心をそっと整えてくれますように。",
    sender: "月見の庵より",
    season: "autumn",
    timeOfDay: "night",
    source: "curated",
  },

  // Winter
  {
    id: "curated-winter-morning-1",
    title: "薄氷の朝に",
    message: "凛とした冬の朝ほど、差し込む陽光の温かさが嬉しくなります。\n小さな温もりをひとつポケットに入れて、今日も穏やかに過ごせますように。",
    sender: "雪国の郵便屋",
    season: "winter",
    timeOfDay: "morning",
    source: "curated",
  },
  {
    id: "curated-winter-afternoon-1",
    title: "冬陽のさざ波",
    message: "冷たい水の中でも、底の生きものたちは春を待ちながら静かに息づいています。\n今は休む季節でも大丈夫。見えないところで、ちゃんと力は蓄えられています。",
    sender: "静かな岸辺の守り人",
    season: "winter",
    timeOfDay: "afternoon",
    source: "curated",
  },
  {
    id: "curated-winter-evening-1",
    title: "雪灯りのころ",
    message: "早く暮れる冬の夕方は、灯りの温かさが心に沁みます。\n外の寒さを忘れるくらい、今夜はあたたかくしてお過ごしください。",
    sender: "灯りをともす人",
    season: "winter",
    timeOfDay: "evening",
    source: "curated",
  },
  {
    id: "curated-winter-night-1",
    title: "星降る冬の夜",
    message: "冬の夜空は一年でいちばん澄んでいて、水面にも星がよく映ります。\n静かに漂うこの小瓶が、眠る前のひとときに小さな安らぎを届けられますように。",
    sender: "冬星座の案内人",
    season: "winter",
    timeOfDay: "night",
    source: "curated",
  },
];
