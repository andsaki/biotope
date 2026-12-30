import React, { useEffect, useState, type RefObject } from "react";
import { useSeason, useTimePreview, type TimePreviewMode } from "../contexts";
import SimulationClock from "./SimulationClock";
import { BottleJournalPanel } from "./BottleJournalPanel";
import { UxHintOverlay } from "./UxHintOverlay";
import { UiOpenButton } from "./UiOpenButton";
import { FloatingUiHint } from "./FloatingUiHint";
import { UiPanelCloseButton } from "./UiPanelCloseButton";
import { InlineAmbientHint } from "./InlineAmbientHint";
import { ScreenshotButton } from "./ScreenshotButton";
import { tokens } from "@/styles/tokens";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useAmbientSound } from "@/hooks/useAmbientSound";
import type { HintProgress } from "@/hooks/useUxHints";
import { loadBottleJournal, type BottleJournalEntry } from "@/utils/bottleJournal";

interface UIProps {
  showHints?: boolean;
  showUiHint?: boolean;
  showWaterHint?: boolean;
  hintProgress?: HintProgress;
  onDismissHints?: () => void;
  onReopenHints?: () => void;
  onPanelOpened?: () => void;
  onPanelOpenChange?: (isOpen: boolean) => void;
  onAmbientToggle?: () => void;
  screenshotCanvasRef?: RefObject<HTMLCanvasElement | null>;
}

/**
 * メインUIコンポーネント
 * 時計表示と季節選択パネルを提供
 */
const UI: React.FC<UIProps> = ({
  showHints = false,
  showUiHint = false,
  showWaterHint = false,
  hintProgress,
  onDismissHints,
  onReopenHints,
  onPanelOpened,
  onPanelOpenChange,
  onAmbientToggle,
  screenshotCanvasRef,
}) => {
  const { season, setSeason } = useSeason();
  const { mode: timeMode, setMode: setTimeMode } = useTimePreview();
  const isMobile = useIsMobile();
  const [isSeasonPanelOpen, setIsSeasonPanelOpen] = useState(false);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [journalEntries, setJournalEntries] = useState<BottleJournalEntry[]>([]);
  const ambientControls = useAmbientSound();

  const progress = hintProgress ?? {
    hasOpenedPanel: false,
    hasToggledAmbient: false,
    hasWaterRippled: false,
    hasBottleOpened: false,
  };

  const handleSeasonChange = (
    newSeason: "spring" | "summer" | "autumn" | "winter"
  ) => {
    setSeason(newSeason);
    // モバイルでは選択後にパネルを閉じる
    if (isMobile) {
      setIsSeasonPanelOpen(false);
    }
  };

  const seasonIcons = {
    spring: "春",
    summer: "夏",
    autumn: "秋",
    winter: "冬",
  };

  const seasonLabels = {
    spring: "春に切り替える",
    summer: "夏に切り替える",
    autumn: "秋に切り替える",
    winter: "冬に切り替える",
  };

  const timeModes: Array<{ mode: TimePreviewMode; label: string; ariaLabel: string }> = [
    { mode: "live", label: "今", ariaLabel: "現在の時刻に戻す" },
    { mode: "morning", label: "朝", ariaLabel: "朝の光景を見る" },
    { mode: "afternoon", label: "昼", ariaLabel: "昼の光景を見る" },
    { mode: "evening", label: "夕", ariaLabel: "夕暮れの光景を見る" },
    { mode: "night", label: "夜", ariaLabel: "夜の光景を見る" },
  ];

  const handleOpenPanel = () => {
    setIsSeasonPanelOpen(true);
    onPanelOpened?.();
  };

  const handleJournalToggle = () => {
    setJournalEntries(loadBottleJournal());
    setIsJournalOpen((open) => !open);
  };

  const handleAmbientToggle = () => {
    ambientControls.toggleMute();
    onAmbientToggle?.();
  };

  useEffect(() => {
    onPanelOpenChange?.(isSeasonPanelOpen);
  }, [isSeasonPanelOpen, onPanelOpenChange]);

  useEffect(() => {
    if (!isSeasonPanelOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      event.preventDefault();
      setIsJournalOpen(false);
      setIsSeasonPanelOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSeasonPanelOpen]);

  const guideItems = [
    {
      done: progress.hasOpenedPanel,
      label: "右上から季節をひらく",
    },
    {
      done: progress.hasToggledAmbient,
      label: isMobile ? "環境音をタップで切り替える" : "環境音をクリックして切り替える",
    },
    {
      done: progress.hasBottleOpened,
      label: isMobile ? "漂流瓶をタップして便りを読む" : "漂流瓶をクリックして便りを読む",
    },
    {
      done: progress.hasWaterRippled,
      label: isMobile ? "水面をタップして波紋を見る" : "水面をクリックして波紋を見る",
    },
  ];

  const uiHintText = !progress.hasOpenedPanel
    ? isMobile
      ? "ここから季節と音をひらく"
      : "ここから季節と環境音をひらく"
    : isMobile
      ? "環境音はここで切り替え"
      : "環境音はこのパネルで切り替え";

  const showFloatingUiHint = showUiHint && !isSeasonPanelOpen;
  const showInlineAmbientHint =
    showUiHint && isSeasonPanelOpen && progress.hasOpenedPanel && !progress.hasToggledAmbient;

  const getButtonStyle = (isActive: boolean) => ({
    fontFamily: tokens.typography.fontFamily.serif,
    fontSize: '16px',
    fontWeight: isActive ? 500 : 400,
    padding: `${tokens.spacing.sm} ${tokens.spacing.md}`,
    border: isActive
      ? '1px solid rgba(255, 255, 255, 0.4)'
      : '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '12px',
    background: isActive
      ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.15))'
      : 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    color: isActive ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0.7)',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: isActive
      ? '0 4px 12px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
      : '0 2px 6px rgba(0, 0, 0, 0.2)',
    textShadow: isActive ? '0 1px 2px rgba(0, 0, 0, 0.2)' : 'none',
  });

  const getAmbientButtonStyle = (isMuted: boolean) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: isMobile ? 'center' : 'flex-start',
    gap: tokens.spacing.xs,
    fontFamily: tokens.typography.fontFamily.serif,
    fontSize: isMobile ? '13px' : '14px',
    fontWeight: 400,
    padding: `${tokens.spacing.xs} ${tokens.spacing.md}`,
    width: isMobile ? '100%' : 'auto',
    borderRadius: '999px',
    border: '1px solid rgba(255, 255, 255, 0.25)',
    color: 'rgba(255, 255, 255, 0.85)',
    background: isMuted
      ? 'rgba(255, 255, 255, 0.08)'
      : 'linear-gradient(120deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.12))',
    cursor: 'pointer',
    transition: tokens.transitions.base,
    boxShadow: isMuted
      ? '0 4px 12px rgba(0, 0, 0, 0.2)'
      : '0 6px 20px rgba(0, 0, 0, 0.35)',
  });

  const getPanelButtonStyle = () => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: isMobile ? 'center' : 'flex-start',
    gap: tokens.spacing.xs,
    fontFamily: tokens.typography.fontFamily.serif,
    fontSize: isMobile ? '13px' : '14px',
    fontWeight: 400,
    padding: `${tokens.spacing.xs} ${tokens.spacing.md}`,
    width: isMobile ? '100%' : 'auto',
    borderRadius: '999px',
    border: '1px solid rgba(255, 255, 255, 0.22)',
    color: 'rgba(255, 255, 255, 0.86)',
    background: 'rgba(255, 255, 255, 0.08)',
    cursor: 'pointer',
    transition: tokens.transitions.base,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
  });

  return (
    <>
      {/* UIパネル全体 */}
      <div
        className={`ui-panel-wrapper ${isSeasonPanelOpen ? "open" : ""}`}
        style={{
          position: 'fixed',
          zIndex: tokens.zIndex.modal,
          display: 'flex',
          flexDirection: 'column',
          gap: tokens.spacing.lg,
          padding: 0,
          opacity: isSeasonPanelOpen ? 1 : 0,
          pointerEvents: isSeasonPanelOpen ? 'all' : 'none',
          transition: tokens.transitions.base,
          top: isMobile ? tokens.positioning.mobile.top : tokens.positioning.pc.top,
          right: isMobile ? tokens.positioning.mobile.right : tokens.positioning.pc.right,
          ...(isMobile ? {
            maxWidth: 'min(256px, calc(100vw - 24px))',
            transform: isSeasonPanelOpen ? 'translateX(0) scale(0.95)' : 'translateX(100%) scale(0.95)',
            transformOrigin: 'top right',
          } : {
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
            padding: isMobile ? tokens.spacing.lg : tokens.spacing.lg,
            border: '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.06))',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            boxShadow: `
              0 8px 32px rgba(0, 0, 0, 0.4),
              inset 0 1px 0 rgba(255, 255, 255, 0.3),
              inset 0 -1px 0 rgba(0, 0, 0, 0.2)
            `,
          }}
        >
          <UiPanelCloseButton onClose={() => setIsSeasonPanelOpen(false)} />

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: tokens.spacing.sm,
              width: '100%',
              paddingRight: isMobile ? 0 : tokens.spacing.lg,
            }}
          >
            <h3
              style={{
                position: 'relative',
                margin: 0,
                marginBottom: 0,
                fontFamily: tokens.typography.fontFamily.serif,
                fontSize: isMobile ? '14px' : '20px',
                fontWeight: 300,
                color: 'rgba(255, 255, 255, 0.95)',
                textAlign: isMobile ? 'center' : 'left',
                letterSpacing: isMobile ? '4px' : '8px',
                textShadow: '0 2px 8px rgba(0, 0, 0, 0.3), 0 0 20px rgba(255, 255, 255, 0.1)',
              }}
            >
              四季
            </h3>
            <div
              style={{
                display: 'flex',
                justifyContent: isMobile ? 'center' : 'flex-end',
                flexDirection: 'column',
                alignItems: isMobile ? 'stretch' : 'flex-end',
                gap: tokens.spacing.xs,
              }}
            >
              <button
                className="glass-control-button"
                type="button"
                onClick={handleAmbientToggle}
                disabled={!ambientControls.isSupported}
                aria-pressed={ambientControls.isMuted}
                aria-label={
                  ambientControls.isSupported
                    ? ambientControls.isMuted
                      ? "環境音をオンにする"
                      : "環境音をオフにする"
                    : "環境音はこの環境では利用できません"
                }
                style={{
                  ...getAmbientButtonStyle(ambientControls.isMuted),
                  width: isMobile ? '100%' : 'auto',
                  opacity: ambientControls.isSupported ? 1 : 0.6,
                }}
              >
                <span aria-hidden="true">
                  {ambientControls.isMuted ? "🔇" : "🎧"}
                </span>
                {ambientControls.isSupported
                  ? ambientControls.isMuted
                    ? "環境音 OFF"
                    : "環境音 ON"
                  : "環境音 非対応"}
              </button>

              {showInlineAmbientHint && (
                <InlineAmbientHint text={uiHintText} isMobile={isMobile} />
              )}

              <button
                className="glass-control-button"
                type="button"
                onClick={handleJournalToggle}
                aria-expanded={isJournalOpen}
                aria-label={isJournalOpen ? "最近の便りを閉じる" : "最近の便りを開く"}
                style={getPanelButtonStyle()}
              >
                <span aria-hidden="true">✉</span>
                最近の便り
              </button>

              {screenshotCanvasRef && (
                <ScreenshotButton
                  canvasRef={screenshotCanvasRef}
                  isMobile={isMobile}
                />
              )}
            </div>
          </div>

          <div
            style={{
              position: 'relative',
              display: isMobile ? 'grid' : 'flex',
              ...(isMobile ? {
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: tokens.spacing.sm,
              } : {
                gap: tokens.spacing.lg,
              }),
            }}
          >
            <button
              className="glass-control-button"
              type="button"
              onClick={() => handleSeasonChange("spring")}
              aria-label={seasonLabels.spring}
              aria-pressed={season === "spring"}
              style={{
                ...getButtonStyle(season === "spring"),
                ...(isMobile && { fontSize: '15px' }),
              }}
            >
              {seasonIcons.spring}
            </button>
            <button
              className="glass-control-button"
              type="button"
              onClick={() => handleSeasonChange("summer")}
              aria-label={seasonLabels.summer}
              aria-pressed={season === "summer"}
              style={{
                ...getButtonStyle(season === "summer"),
                ...(isMobile && { fontSize: '15px' }),
              }}
            >
              {seasonIcons.summer}
            </button>
            <button
              className="glass-control-button"
              type="button"
              onClick={() => handleSeasonChange("autumn")}
              aria-label={seasonLabels.autumn}
              aria-pressed={season === "autumn"}
              style={{
                ...getButtonStyle(season === "autumn"),
                ...(isMobile && { fontSize: '15px' }),
              }}
            >
              {seasonIcons.autumn}
            </button>
            <button
              className="glass-control-button"
              type="button"
              onClick={() => handleSeasonChange("winter")}
              aria-label={seasonLabels.winter}
              aria-pressed={season === "winter"}
              style={{
                ...getButtonStyle(season === "winter"),
                ...(isMobile && { fontSize: '15px' }),
              }}
            >
              {seasonIcons.winter}
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              paddingTop: '10px',
              borderTop: '1px solid rgba(255, 255, 255, 0.14)',
            }}
          >
            <span
              style={{
                fontFamily: tokens.typography.fontFamily.serif,
                fontSize: isMobile ? '11px' : '12px',
                letterSpacing: '0.2em',
                color: 'rgba(255, 255, 255, 0.72)',
                textAlign: isMobile ? 'center' : 'left',
              }}
            >
              刻のうつろい
            </span>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '6px',
              }}
            >
              {timeModes.map(({ mode, label, ariaLabel }) => {
                const isActive = timeMode === mode;
                return (
                  <button
                    key={mode}
                    className="glass-control-button"
                    type="button"
                    onClick={() => setTimeMode(mode)}
                    aria-label={ariaLabel}
                    aria-pressed={isActive}
                    style={{
                      fontFamily: tokens.typography.fontFamily.serif,
                      fontSize: isMobile ? '12px' : '13px',
                      fontWeight: isActive ? 500 : 400,
                      minHeight: '36px',
                      padding: '6px 4px',
                      borderRadius: '10px',
                      border: isActive
                        ? '1px solid rgba(255, 232, 168, 0.58)'
                        : '1px solid rgba(255, 255, 255, 0.14)',
                      background: isActive
                        ? 'linear-gradient(135deg, rgba(255, 224, 148, 0.26), rgba(255, 255, 255, 0.12))'
                        : 'rgba(255, 255, 255, 0.05)',
                      color: isActive ? '#fff5da' : 'rgba(255, 255, 255, 0.74)',
                      cursor: 'pointer',
                      transition: tokens.transitions.base,
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {isJournalOpen && (
            <BottleJournalPanel entries={journalEntries} isMobile={isMobile} />
          )}
        </div>

        {/* 時計 */}
        <div style={{ position: 'relative' }}>
          <SimulationClock />
        </div>
      </div>

      {/* 開くボタン */}
      {!isSeasonPanelOpen && (
        <UiOpenButton
          isMobile={isMobile}
          season={season}
          seasonIcons={seasonIcons}
          onOpen={handleOpenPanel}
        />
      )}

      {showFloatingUiHint && (
        <FloatingUiHint text={uiHintText} isMobile={isMobile} />
      )}

      <UxHintOverlay
        guideItems={guideItems}
        isMobile={isMobile}
        showHints={showHints}
        showWaterHint={showWaterHint}
        onDismissHints={onDismissHints}
        onReopenHints={onReopenHints}
      />
    </>
  );
};

export default UI;
