import React, { useMemo, useState } from "react";
import type { ReactNode } from "react";

import { useRealTime } from "../../hooks/useRealTime";
import {
  DayPeriodContext,
  RealTimeContext,
  TimePreviewContext,
  type RealTime,
  type TimePreviewMode,
} from "./context";

const PREVIEW_TIMES: Record<Exclude<TimePreviewMode, "live">, { time: RealTime; isDay: boolean }> = {
  morning: { time: { hours: 7, minutes: 30, seconds: 0 }, isDay: true },
  afternoon: { time: { hours: 13, minutes: 30, seconds: 0 }, isDay: true },
  evening: { time: { hours: 17, minutes: 45, seconds: 0 }, isDay: true },
  night: { time: { hours: 21, minutes: 30, seconds: 0 }, isDay: false },
};

/**
 * 時間コンテキストのプロバイダー
 * リアルタイム時刻と、任意の時間帯プレビュー（朝・昼・夕・夜）を提供
 */
export const TimeProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { isDay: liveIsDay, realTime: liveRealTime } = useRealTime();
  const [mode, setMode] = useState<TimePreviewMode>("live");

  const effectiveIsDay = mode === "live" ? liveIsDay : PREVIEW_TIMES[mode].isDay;
  const effectiveTime = mode === "live" ? liveRealTime : PREVIEW_TIMES[mode].time;

  const previewValue = useMemo(() => ({ mode, setMode }), [mode]);

  return (
    <TimePreviewContext.Provider value={previewValue}>
      <DayPeriodContext.Provider value={effectiveIsDay}>
        <RealTimeContext.Provider value={effectiveTime}>
          {children}
        </RealTimeContext.Provider>
      </DayPeriodContext.Provider>
    </TimePreviewContext.Provider>
  );
};
