import React, { useState } from "react";
import { useSeason } from "../contexts/SeasonContext";
import SimulationClock from "./SimulationClock";
import { tokens } from "@/styles/tokens";
import { useIsMobile } from "@/hooks/useIsMobile";

/**
 * メインUIコンポーネント
 * 時計表示と季節選択パネルを提供
 */
const UI: React.FC = () => {
  const { season, setSeason } = useSeason();
  const isMobile = useIsMobile();
  const [isSeasonPanelOpen, setIsSeasonPanelOpen] = useState(false);

  const handleSeasonChange = (
    newSeason: "spring" | "summer" | "autumn" | "winter"
  ) => {
    setSeason(newSeason);
  };

  const seasonIcons = {
    spring: "春",
    summer: "夏",
    autumn: "秋",
    winter: "冬",
  };

  const getButtonStyle = (isActive: boolean): React.CSSProperties => ({
    fontFamily: tokens.typography.fontFamily.serif,
    fontSize: isMobile ? '15px' : '16px',
    fontWeight: isActive ? 500 : 400,
    minWidth: '48px',
    minHeight: '44px',
    padding: `${tokens.spacing.sm} ${tokens.spacing.md}`,
    border: isActive
      ? '1px solid rgba(255, 255, 255, 0.45)'
      : '1px solid rgba(255, 255, 255, 0.16)',
    borderRadius: '12px',
    background: isActive
      ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0.16))'
      : 'rgba(255, 255, 255, 0.06)',
    color: isActive ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0.78)',
    cursor: 'pointer',
    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: isActive
      ? '0 4px 12px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
      : '0 2px 6px rgba(0, 0, 0, 0.2)',
    textShadow: isActive ? '0 1px 2px rgba(0, 0, 0, 0.2)' : 'none',
  });

  return (
    <>
      {/* パネル展開時の背景クリック領域（モバイルで閉じやすくする） */}
      {isSeasonPanelOpen && (
        <div
          onClick={() => setIsSeasonPanelOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: tokens.zIndex.modal - 1,
          }}
        />
      )}

      {/* UIパネル全体 */}
      <div
        className={`ui-panel-wrapper ${isSeasonPanelOpen ? "open" : ""}`}
        aria-hidden={!isSeasonPanelOpen}
        style={{
          position: 'fixed',
          zIndex: tokens.zIndex.modal,
          display: 'flex',
          flexDirection: 'column',
          gap: isMobile ? tokens.spacing.sm : tokens.spacing.lg,
          padding: 0,
          opacity: isSeasonPanelOpen ? 1 : 0,
          visibility: isSeasonPanelOpen ? 'visible' : 'hidden',
          pointerEvents: isSeasonPanelOpen ? 'auto' : 'none',
          transition: tokens.transitions.base,
          top: isMobile ? 'max(12px, env(safe-area-inset-top))' : tokens.positioning.pc.top,
          right: isMobile ? 'max(12px, env(safe-area-inset-right))' : tokens.positioning.pc.right,
          ...(isMobile
            ? {
                width: 'min(220px, calc(100vw - 24px))',
                transform: isSeasonPanelOpen ? 'translateY(0)' : 'translateY(-8px)',
              }
            : {
                transform: isSeasonPanelOpen ? 'translateX(0)' : 'translateX(20px)',
              }),
        }}
      >
        {/* 四季セレクタ */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            gap: tokens.spacing.md,
            padding: tokens.spacing.lg,
            border: '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(18, 42, 58, 0.72), rgba(14, 34, 48, 0.6))',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            boxShadow: `
              0 8px 32px rgba(0, 0, 0, 0.4),
              inset 0 1px 0 rgba(255, 255, 255, 0.28),
              inset 0 -1px 0 rgba(0, 0, 0, 0.2)
            `,
          }}
        >
          {/* 閉じるボタン */}
          <button
            type="button"
            onClick={() => setIsSeasonPanelOpen(false)}
            aria-label="四季パネルを閉じる"
            style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              zIndex: tokens.zIndex.dropdown,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '44px',
              height: '44px',
              padding: 0,
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              fontSize: '16px',
              fontWeight: '300',
              lineHeight: 1,
              color: 'rgba(255, 255, 255, 0.9)',
              background: 'rgba(255, 255, 255, 0.08)',
              cursor: 'pointer',
              transition: 'background-color 0.2s ease, border-color 0.2s ease',
            }}
          >
            ✕
          </button>

          <h3
            style={{
              position: 'relative',
              margin: 0,
              minHeight: '30px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: tokens.typography.fontFamily.serif,
              fontSize: isMobile ? '17px' : '20px',
              fontWeight: 400,
              color: 'rgba(255, 255, 255, 0.95)',
              textAlign: 'center',
              letterSpacing: isMobile ? '6px' : '8px',
              textShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
            }}
          >
            四季
          </h3>

          <div
            style={{
              position: 'relative',
              display: isMobile ? 'grid' : 'flex',
              ...(isMobile
                ? {
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: tokens.spacing.sm,
                  }
                : {
                    gap: tokens.spacing.md,
                  }),
            }}
          >
            {(["spring", "summer", "autumn", "winter"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleSeasonChange(s)}
                style={getButtonStyle(season === s)}
              >
                {seasonIcons[s]}
              </button>
            ))}
          </div>
        </div>

        {/* 時計 */}
        <div style={{ position: 'relative' }}>
          <SimulationClock />
        </div>
      </div>

      {/* 開くボタン */}
      {!isSeasonPanelOpen && (
        <button
          type="button"
          onClick={() => setIsSeasonPanelOpen(true)}
          aria-label="四季と時計のパネルを開く"
          style={{
            position: 'fixed',
            top: isMobile ? 'max(12px, env(safe-area-inset-top))' : tokens.positioning.pc.top,
            right: isMobile ? 'max(12px, env(safe-area-inset-right))' : tokens.positioning.pc.right,
            zIndex: tokens.zIndex.ui,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            minWidth: '44px',
            minHeight: '44px',
            padding: isMobile ? '0 14px' : '0 16px',
            border: '1px solid rgba(255, 255, 255, 0.22)',
            borderRadius: '999px',
            fontFamily: tokens.typography.fontFamily.serif,
            fontSize: isMobile ? '15px' : '16px',
            fontWeight: 400,
            letterSpacing: '0.1em',
            color: 'rgba(255, 255, 255, 0.95)',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.08))',
            backdropFilter: 'blur(18px) saturate(180%)',
            WebkitBackdropFilter: 'blur(18px) saturate(180%)',
            boxShadow: `
              0 8px 28px rgba(0, 0, 0, 0.35),
              inset 0 1px 0 rgba(255, 255, 255, 0.3)
            `,
            cursor: 'pointer',
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
          }}
        >
          <span>{seasonIcons[season]}</span>
          <span
            style={{
              fontSize: '12px',
              opacity: 0.78,
              borderLeft: '1px solid rgba(255, 255, 255, 0.28)',
              paddingLeft: '8px',
            }}
          >
            四季
          </span>
        </button>
      )}
    </>
  );
};

export default UI;
