import { createContext } from "react";

/** 現在時刻の型定義 */
export interface RealTime {
  hours: number;
  minutes: number;
  seconds: number;
}

/** 時間帯プレビューモード */
export type TimePreviewMode = "live" | "morning" | "afternoon" | "evening" | "night";

export interface TimePreviewContextValue {
  mode: TimePreviewMode;
  setMode: (mode: TimePreviewMode) => void;
}

export const DayPeriodContext = createContext<boolean | undefined>(undefined);
export const RealTimeContext = createContext<RealTime | undefined>(undefined);
export const TimePreviewContext = createContext<TimePreviewContextValue | undefined>(undefined);
