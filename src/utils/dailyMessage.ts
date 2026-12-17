import {
  CURATED_LETTERS,
  type BottleLetter,
  type SeasonKey,
} from "../constants/bottleLetters";
import { getTimeOfDay, type TimeOfDay } from "./time";

export interface DailyMessageResponse {
  date: string;
  dateDescription: string;
  message: string;
  generatedAt: string;
  source?: "gemini" | "fallback";
  cacheTtl?: number;
}

const DAILY_CACHE_KEY = "daily_message_cache_v2";
const SAVED_LETTERS_KEY = "biotope_saved_letters_v1";
const CAST_LETTERS_KEY = "biotope_cast_letters_v1";
const LAST_READ_SLOT_KEY = "biotope_last_read_slot_v1";

/**
 * 日本時間（Asia/Tokyo）ベースの日付と時間帯キーを生成
 */
export function getCurrentSlotKey(date = new Date()): {
  slotKey: string;
  dateLabel: string;
  timeOfDay: TimeOfDay;
} {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
    weekday: "short",
  }).formatToParts(date);

  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const year = getPart("year");
  const month = getPart("month");
  const day = getPart("day");
  const rawHour = Number(getPart("hour"));
  const hour = Number.isFinite(rawHour) ? rawHour % 24 : date.getHours();
  const timeOfDay = getTimeOfDay(hour);

  const weekdayMap: Record<string, string> = {
    Sun: "日",
    Mon: "月",
    Tue: "火",
    Wed: "水",
    Thu: "木",
    Fri: "金",
    Sat: "土",
  };
  const weekday = weekdayMap[getPart("weekday")] ?? "";

  return {
    slotKey: `${year}-${month}-${day}-${timeOfDay}`,
    dateLabel: `${Number(month)}月${Number(day)}日${weekday ? `（${weekday}）` : ""}`,
    timeOfDay,
  };
}

function isMatchingSlotDate(cachedDate: string | undefined, slotKey: string): boolean {
  if (!cachedDate) return false;
  return cachedDate === slotKey || cachedDate.endsWith(`-${slotKey}`);
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ストレージ容量超過やプライベートモード時は無視
  }
}

/**
 * 未読の便りがあるかチェック
 */
export function hasUnreadLetter(): boolean {
  try {
    const { slotKey } = getCurrentSlotKey();
    return localStorage.getItem(LAST_READ_SLOT_KEY) !== slotKey;
  } catch {
    return false;
  }
}

/**
 * 現在の時間帯の便りを既読にする
 */
export function markCurrentLetterRead(): void {
  try {
    const { slotKey } = getCurrentSlotKey();
    localStorage.setItem(LAST_READ_SLOT_KEY, slotKey);
  } catch {
    // 無視
  }
}

/**
 * お気に入り保存済みの便りを取得
 */
export function getSavedLetters(): BottleLetter[] {
  return readJsonStorage<BottleLetter[]>(SAVED_LETTERS_KEY, []);
}

/**
 * お気に入りに保存 / 解除
 */
export function toggleSavedLetter(letter: BottleLetter): BottleLetter[] {
  const current = getSavedLetters();
  const exists = current.some((item) => item.id === letter.id);
  const next = exists
    ? current.filter((item) => item.id !== letter.id)
    : [{ ...letter, createdAt: letter.createdAt ?? new Date().toISOString() }, ...current];
  writeJsonStorage(SAVED_LETTERS_KEY, next);
  return next;
}

/**
 * 自分が流した便りを取得
 */
export function getCastLetters(): BottleLetter[] {
  return readJsonStorage<BottleLetter[]>(CAST_LETTERS_KEY, []);
}

/**
 * 新しい便りを流す（保存）
 */
export function saveCastLetter(params: {
  message: string;
  sender: string;
  season: SeasonKey;
  timeOfDay: TimeOfDay;
}): { letter: BottleLetter; allCast: BottleLetter[] } {
  const { dateLabel } = getCurrentSlotKey();
  const newLetter: BottleLetter = {
    id: `self-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: "あなたが流した便り",
    message: params.message.trim(),
    sender: params.sender.trim() || "水辺の旅人",
    season: params.season,
    timeOfDay: params.timeOfDay,
    source: "self",
    createdAt: new Date().toISOString(),
    dateLabel,
  };

  const next = [newLetter, ...getCastLetters()];
  writeJsonStorage(CAST_LETTERS_KEY, next);
  return { letter: newLetter, allCast: next };
}

/**
 * 流した便りを削除
 */
export function deleteCastLetter(id: string): BottleLetter[] {
  const next = getCastLetters().filter((item) => item.id !== id);
  writeJsonStorage(CAST_LETTERS_KEY, next);
  return next;
}

/**
 * 季節・時間帯に合う便りを候補から選択（現在の便りと重複しないよう調整）
 */
export function pickCuratedLetter(
  season: SeasonKey,
  timeOfDay: TimeOfDay,
  excludeId?: string,
  includeOwnBottle = false
): BottleLetter {
  const { dateLabel } = getCurrentSlotKey();
  const castLetters = includeOwnBottle ? getCastLetters() : [];

  // たまに自分が過去に流した便りが巡り戻る
  if (includeOwnBottle && castLetters.length > 0 && Math.random() < 0.25) {
    const ownCandidates = castLetters.filter((item) => item.id !== excludeId);
    if (ownCandidates.length > 0) {
      const picked = ownCandidates[Math.floor(Math.random() * ownCandidates.length)];
      return {
        ...picked,
        title: "巡り戻ったあなたの便り",
      };
    }
  }

  const exactMatch = CURATED_LETTERS.filter(
    (letter) => letter.season === season && letter.timeOfDay === timeOfDay && letter.id !== excludeId
  );
  const seasonMatch = CURATED_LETTERS.filter(
    (letter) => letter.season === season && letter.id !== excludeId
  );
  const pool =
    exactMatch.length > 0
      ? exactMatch
      : seasonMatch.length > 0
        ? seasonMatch
        : CURATED_LETTERS.filter((letter) => letter.id !== excludeId);

  const selected = pool[Math.floor(Math.random() * pool.length)] ?? CURATED_LETTERS[0];
  return {
    ...selected,
    dateLabel,
  };
}

/**
 * 今日のAI便りを取得（API不可・ローカル開発時は季節に合う詩的な便りを返す）
 */
export async function fetchDailyLetter(
  season: SeasonKey,
  timeOfDay: TimeOfDay
): Promise<BottleLetter> {
  const { slotKey, dateLabel } = getCurrentSlotKey();
  const API_ENDPOINT = `/api/daily-message?slot=${encodeURIComponent(slotKey)}`;

  try {
    const cached = readJsonStorage<DailyMessageResponse | null>(DAILY_CACHE_KEY, null);
    if (cached && isMatchingSlotDate(cached.date, slotKey) && cached.message) {
      return {
        id: `daily-${slotKey}`,
        title: "今日、水辺に届いた便り",
        message: cached.message,
        sender: cached.source === "gemini" ? "風の語り部より" : "水辺の便り",
        season,
        timeOfDay,
        source: cached.source === "gemini" ? "gemini" : "curated",
        dateLabel: cached.dateDescription || dateLabel,
      };
    }

    const response = await fetch(API_ENDPOINT);
    if (response.ok) {
      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        const data: DailyMessageResponse = await response.json();
        if (data.message) {
          writeJsonStorage(DAILY_CACHE_KEY, data);
          return {
            id: `daily-${data.date || slotKey}`,
            title: "今日、水辺に届いた便り",
            message: data.message,
            sender: data.source === "gemini" ? "風の語り部より" : "水辺の便り",
            season,
            timeOfDay,
            source: data.source === "gemini" ? "gemini" : "curated",
            dateLabel: data.dateDescription || dateLabel,
          };
        }
      }
    }
  } catch {
    // API未起動時などは下の詩的便りフォールバックへ進む
  }

  return pickCuratedLetter(season, timeOfDay);
}
