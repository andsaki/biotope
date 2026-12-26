/**
 * 毎日のメッセージAPI関連のユーティリティ
 */

export interface DailyMessageResponse {
  date: string;
  dateDescription: string;
  message: string;
  generatedAt: string;
  source?: 'gemini' | 'cloudflare-ai' | 'fallback';
  cacheTtl?: number;
}

const getJapanSlotKey = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';

  const year = getPart('year');
  const month = getPart('month');
  const day = getPart('day');
  const rawHour = Number(getPart('hour'));
  const hour = Number.isFinite(rawHour) ? rawHour % 24 : date.getHours();
  const timeOfDay =
    hour >= 5 && hour < 11
      ? 'morning'
      : hour >= 11 && hour < 17
        ? 'afternoon'
        : hour >= 17 && hour < 21
          ? 'evening'
          : 'night';

  return `${year}-${month}-${day}-${timeOfDay}`;
};

const isCurrentSlotCache = (dateKey: string, slotKey: string) => {
  return dateKey === slotKey || dateKey.endsWith(`-${slotKey}`);
};

const isDailyMessageResponse = (value: unknown): value is DailyMessageResponse => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  return (
    'date' in value &&
    'dateDescription' in value &&
    'message' in value &&
    'generatedAt' in value &&
    typeof value.date === 'string' &&
    typeof value.dateDescription === 'string' &&
    typeof value.message === 'string' &&
    typeof value.generatedAt === 'string'
  );
};

const readCachedMessage = (cacheKey: string, slotKey: string): string | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const cached = window.localStorage.getItem(cacheKey);
    if (!cached) {
      return null;
    }

    const cachedData: unknown = JSON.parse(cached);
    if (!isDailyMessageResponse(cachedData)) {
      window.localStorage.removeItem(cacheKey);
      return null;
    }

    return isCurrentSlotCache(cachedData.date, slotKey) ? cachedData.message : null;
  } catch {
    try {
      window.localStorage.removeItem(cacheKey);
    } catch {
      // 破損キャッシュの削除に失敗しても、API取得へ進めばよい
    }
    return null;
  }
};

const writeCachedMessage = (cacheKey: string, data: DailyMessageResponse) => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(cacheKey, JSON.stringify(data));
  } catch {
    // キャッシュできなくても、取得した本文は返す
  }
};

/**
 * 毎日のメッセージをAPIから取得
 * localStorageでキャッシュして1日1回のみ取得
 */
export async function fetchDailyMessage(): Promise<string | null> {
  const CACHE_KEY = 'daily_message_cache_v4';
  const slotKey = getJapanSlotKey();
  const API_ENDPOINT = `/api/daily-message?slot=${encodeURIComponent(slotKey)}`;

  try {
    const cachedMessage = readCachedMessage(CACHE_KEY, slotKey);
    if (cachedMessage) {
      return cachedMessage;
    }

    // APIから取得。Vite単体のdev serverではFunctions APIがなくHTMLが返るため、
    // JSON以外は通常のフォールバックとして扱う。
    const response = await fetch(API_ENDPOINT);
    if (!response.ok) {
      return null;
    }

    const contentType = response.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
      return null;
    }

    const data: unknown = await response.json();
    if (!isDailyMessageResponse(data)) {
      return null;
    }

    writeCachedMessage(CACHE_KEY, data);

    return data.message;
  } catch {
    return null;
  }
}
