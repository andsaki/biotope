import React, { Suspense, useRef, useMemo, memo, useState, useEffect, useCallback } from "react";

import { SeasonProvider, useSeason } from "./contexts/SeasonContext";
import { TimeProvider, useTime } from "./contexts/TimeContext";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useProgress } from "@react-three/drei";
import * as THREE from "three";
import FishManager from "./components/FishManager";
import ParticleLayerInstanced from "./components/ParticleLayerInstanced";
import Clouds from "./components/Clouds";
import WindDirectionDisplay from "./components/WindDirectionDisplay";
import Ground from "./components/Ground";
import Stars from "./components/Stars";
import ReflectedStars from "./components/ReflectedStars";
import WaterSurface from "./components/WaterSurface";
import LightingController from "./components/LightingController";
import SundialGnomon from "./components/SundialGnomon";
import SundialBase from "./components/SundialBase";
import Loader from "./components/Loader";
import { DriftingBottle } from "./components/DriftingBottle";
import { BottleButton } from "./components/DriftingBottle/BottleButton";
import { LetterModal } from "./components/DriftingBottle/LetterModal";
import { Sun } from "./components/Sun";
import { SceneLights } from "./components/SceneLights";
import { SeasonalEffects } from "./components/SeasonalEffects";
// import { DebugHelpers } from "./components/DebugHelpers"; // デバッグヘルパーは削除
import { PerformanceMonitorCollector, PerformanceMonitorDisplay } from "./components/PerformanceMonitor";
import type { BottleLetter, SeasonKey } from "./constants/bottleLetters";
import {
  deleteCastLetter,
  fetchDailyLetter,
  getCastLetters,
  getSavedLetters,
  hasUnreadLetter,
  markCurrentLetterRead,
  pickCuratedLetter,
  saveCastLetter,
  toggleSavedLetter,
} from "./utils/dailyMessage";
import { getTimeOfDay } from "./utils/time";

const WaterPlantsLarge = React.lazy(
  () => import("./components/WaterPlantsLarge")
);
const PottedPlant = React.lazy(() => import("./components/PottedPlant"));
const Rocks = React.lazy(() => import("./components/Rocks"));
const BubbleEffect = React.lazy(() => import("./components/BubbleEffect"));

import UI from "./components/UI";
import "./App.css";
import { SIMULATED_SECONDS_PER_REAL_SECOND } from "./constants";
import { useWindDirection } from "./hooks/useWindDirection";
import { useIsMobile } from "./hooks/useIsMobile";
import { calculateSunPosition } from "./utils/sunPosition";
import { ambientAudio } from "./utils/ambientAudio";

// 3Dモデルのpreload
import { preloadModel } from "./hooks/useModelScene";

preloadModel("normalFish");
preloadModel("flatfish");
preloadModel("leaf");
preloadModel("lily");
preloadModel("pottedPlant");

// const DEBUG_MODE = false; // デバッグヘルパーの表示切替 - 削除
const PERFORMANCE_MONITOR = import.meta.env.DEV; // 開発モードで自動的に有効化

// メモ化されたコンポーネント
const MemoizedGround = memo(Ground);
const MemoizedFishManager = memo(FishManager);
const MemoizedParticleLayerInstanced = memo(ParticleLayerInstanced);
const MemoizedClouds = memo(Clouds);
const MemoizedStars = memo(Stars);
const MemoizedReflectedStars = memo(ReflectedStars);
const MemoizedWaterSurface = memo(WaterSurface);
// SundialGnomonはsunPositionを受け取るのでメモ化の条件を調整
const MemoizedSundialGnomon = memo(SundialGnomon);
const MemoizedSundialBase = memo(SundialBase);
const MemoizedDriftingBottle = memo(DriftingBottle);
const MemoizedSeasonalEffects = memo(SeasonalEffects);
const MemoizedWindDirectionDisplay = memo(WindDirectionDisplay);

interface SceneErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode },
  SceneErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            position: "fixed",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            padding: "24px",
            background: "linear-gradient(180deg, #0a1f2e 0%, #1a4a5e 100%)",
            color: "#e8f4f8",
            fontFamily: "'Shippori Mincho', serif",
            zIndex: 500,
          }}
        >
          <p style={{ margin: 0, fontSize: "16px", letterSpacing: "0.08em" }}>
            水辺の描画を読み込めませんでした。
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              minHeight: "44px",
              padding: "10px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(255, 255, 255, 0.35)",
              background: "rgba(255, 255, 255, 0.14)",
              color: "#ffffff",
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            ページを再読み込み
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Canvas内でThree.jsの読み込み状況を監視し、完了時に親へ通知
 */
const LoadingTracker = ({
  onLoaded,
  onProgress
}: {
  onLoaded: () => void;
  onProgress: (progress: number, loadingText: string) => void;
}) => {
  const { active, loaded, total } = useProgress();
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (active) {
      hasStartedRef.current = true;
      if (total > 0) {
        const percentComplete = Math.min(100, Math.max(0, (loaded / total) * 100));
        onProgress(percentComplete, `3Dモデルを読み込み中... (${loaded}/${total})`);
      } else {
        onProgress(15, "水辺を準備しています...");
      }
      return;
    }

    if (hasStartedRef.current || total > 0) {
      onProgress(100, "準備が整いました");
      onLoaded();
    }
  }, [active, loaded, total, onLoaded, onProgress]);

  return null;
};

const MINIMUM_LOADER_MS = 1400;
const LOADER_FADE_MS = 650;
const MAX_LOADER_WAIT_MS = 6000;
type AppStyle = React.CSSProperties & { "--app-background-color"?: string };

/**
 * アプリケーション内部コンポーネント
 * TimeProviderの中で時間情報を使用
 */
const AppContent = () => {
  const { isDay, realTime } = useTime();
  const { season } = useSeason();
  const isMobile = useIsMobile();
  const windDirection = useWindDirection();
  const [assetsLoaded, setAssetsLoaded] = useState(false);
  const [minDelayElapsed, setMinDelayElapsed] = useState(false);
  const [isLoaderVisible, setIsLoaderVisible] = useState(true);
  const [isLoaderFading, setIsLoaderFading] = useState(false);
  const [showGestureHint, setShowGestureHint] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingText, setLoadingText] = useState("初期化中...");
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [currentLetter, setCurrentLetter] = useState<BottleLetter | null>(null);
  const [savedLetters, setSavedLetters] = useState<BottleLetter[]>(() => getSavedLetters());
  const [castLetters, setCastLetters] = useState<BottleLetter[]>(() => getCastLetters());
  const [hasUnread, setHasUnread] = useState<boolean>(() => hasUnreadLetter());
  const [castPulseKey, setCastPulseKey] = useState(0);
  const [bottleRippleKey, setBottleRippleKey] = useState(0);
  const [isSoundOn, setIsSoundOn] = useState(false);
  const isLoading = !(assetsLoaded && minDelayElapsed);
  const currentTimeOfDay = getTimeOfDay(realTime.hours);
  const initialCameraPosition = useMemo<[number, number, number]>(
    () => (isMobile ? [6.8, 12.2, 8.0] : [5.6, 11.0, 6.4]),
    [isMobile]
  );
  const directionalLightRef = useRef<THREE.DirectionalLight>(null!);
  const ambientLightRef = useRef<THREE.AmbientLight>(null!);
  const pointLightRef = useRef<THREE.PointLight>(null!);
  const spotLightRef = useRef<THREE.SpotLight>(null!);

  // 太陽の位置を計算
  const sunPosition = useMemo(
    () => calculateSunPosition(realTime.hours, realTime.minutes),
    [realTime.hours, realTime.minutes]
  );

  // 背景色をメモ化
  const backgroundColor = useMemo(() => isDay ? "#4A90E2" : "#2A2A4E", [isDay]);

  // 最低表示時間と安全タイムアウトを確保
  useEffect(() => {
    const minTimer = setTimeout(() => {
      setMinDelayElapsed(true);
    }, MINIMUM_LOADER_MS);
    const maxTimer = setTimeout(() => {
      setAssetsLoaded(true);
      setMinDelayElapsed(true);
    }, MAX_LOADER_WAIT_MS);
    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
    };
  }, []);

  // ローダーのスムーズなフェードアウトと初回操作ヒント表示
  useEffect(() => {
    if (isLoading) return;
    setIsLoaderFading(true);
    const hideTimer = setTimeout(() => {
      setIsLoaderVisible(false);
      setShowGestureHint(true);
    }, LOADER_FADE_MS);
    return () => clearTimeout(hideTimer);
  }, [isLoading]);

  useEffect(() => {
    if (!showGestureHint) return;
    const hintTimer = setTimeout(() => {
      setShowGestureHint(false);
    }, 4500);
    return () => clearTimeout(hintTimer);
  }, [showGestureHint]);

  const handleAssetsLoaded = useCallback(() => {
    setAssetsLoaded(true);
  }, []);

  const handleProgress = useCallback((progress: number, text: string) => {
    setLoadingProgress(progress);
    setLoadingText(text);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchDailyLetter(season, currentTimeOfDay).then((letter) => {
      if (!cancelled) {
        setCurrentLetter((prev) => {
          if (!prev || prev.source === "curated") {
            return letter;
          }
          return prev;
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [season, currentTimeOfDay]);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const handleToggleSound = useCallback(() => {
    setIsSoundOn((prev) => {
      if (prev) {
        ambientAudio.stop();
        return false;
      }
      const started = ambientAudio.start();
      if (started) {
        ambientAudio.playDroplet(1.1);
      }
      return started;
    });
  }, []);

  const handleWaterTap = useCallback(() => {
    ambientAudio.playDroplet(1.0);
  }, []);

  const handleOpenLetterModal = useCallback(() => {
    setCurrentLetter((prev) => prev ?? pickCuratedLetter(season, currentTimeOfDay));
    setIsLetterOpen(true);
    setHasUnread(false);
    markCurrentLetterRead();
    ambientAudio.playDroplet(1.15);
  }, [season, currentTimeOfDay]);

  const handlePickAnotherLetter = useCallback(() => {
    setCurrentLetter((prev) =>
      pickCuratedLetter(season, currentTimeOfDay, prev?.id, true)
    );
    ambientAudio.playDroplet(1.22);
  }, [season, currentTimeOfDay]);

  const handleToggleSaveLetter = useCallback((letter: BottleLetter) => {
    setSavedLetters(toggleSavedLetter(letter));
  }, []);

  const handleCastBottle = useCallback(
    (params: { message: string; sender: string; season: SeasonKey }) => {
      const { allCast } = saveCastLetter({
        ...params,
        timeOfDay: currentTimeOfDay,
      });
      setCastLetters(allCast);
      setCastPulseKey((prev) => prev + 1);
      ambientAudio.playDroplet(0.85);
    },
    [currentTimeOfDay]
  );

  const handleWatchCast = useCallback(() => {
    setIsLetterOpen(false);
    setCastPulseKey((prev) => prev + 1);
    setBottleRippleKey((prev) => prev + 1);
    ambientAudio.playDroplet(0.85);
  }, []);

  const handleDeleteCastLetter = useCallback((id: string) => {
    setCastLetters(deleteCastLetter(id));
  }, []);

  const appStyle: AppStyle = {
    "--app-background-color": backgroundColor,
  };

  return (
      <div
        className="App"
        style={appStyle}
        onPointerDown={() => {
          if (showGestureHint) setShowGestureHint(false);
        }}
      >
        {isLoaderVisible && (
          <Loader
            progress={loadingProgress}
            loadingText={loadingText}
            isFadingOut={isLoaderFading}
          />
        )}
        <SceneErrorBoundary>
          <Canvas
            className="App-canvas"
            camera={{ position: initialCameraPosition, fov: isMobile ? 64 : 60 }}
            gl={{
              antialias: true,
              powerPreference: "high-performance", // 高性能GPUを優先
              alpha: false, // 透明な背景が不要な場合はfalse
              stencil: false, // ステンシルバッファを無効化してパフォーマンス向上
            }}
            dpr={[1, 2]} // デバイスピクセル比を制限してパフォーマンス向上
            frameloop="always" // 常にレンダリング
            performance={{ min: 0.5 }} // パフォーマンス低下時の最小品質
          >
            {/* Three.jsローダーの完了を検知 */}
            <LoadingTracker onLoaded={handleAssetsLoaded} onProgress={handleProgress} />
            <Suspense fallback={null}>
              <MemoizedStars />
              <MemoizedReflectedStars />

              {/* シーンの背景と霧 */}
              <color attach="background" args={[backgroundColor]} />
              <fog attach="fog" args={[backgroundColor, 10, isDay ? 60 : 40]} />

              {/* ライティング */}
              <SceneLights
                sunPosition={sunPosition}
                directionalLightRef={directionalLightRef}
                ambientLightRef={ambientLightRef}
                pointLightRef={pointLightRef}
                spotLightRef={spotLightRef}
              />
              <LightingController
                directionalLightRef={directionalLightRef}
                ambientLightRef={ambientLightRef}
                pointLightRef={pointLightRef}
                spotLightRef={spotLightRef}
              />

              {/* 太陽 */}
              <Sun position={sunPosition} />
              {/* カメラコントロール */}
              <OrbitControls
                target={[0, 7.2, 0]}
                enableZoom={true}
                enablePan={true}
                enableRotate={true}
                maxDistance={22}
                minDistance={2}
                dampingFactor={0.1}
                enableDamping={true}
              />

              {/* 環境オブジェクト */}
              <MemoizedGround />
              <MemoizedFishManager />
              <WaterPlantsLarge />
              <PottedPlant />
              <Rocks />
              <BubbleEffect />
              <MemoizedWaterSurface onWaterTap={handleWaterTap} />
              <MemoizedSundialGnomon sunPosition={sunPosition} />
              <MemoizedSundialBase />
              <MemoizedDriftingBottle
                position={[-3, 8.2, 2]}
                onOpenBottle={handleOpenLetterModal}
                hasUnread={hasUnread}
                castPulseKey={castPulseKey}
                rippleTriggerKey={bottleRippleKey}
                isModalOpen={isLetterOpen}
              />
              <MemoizedParticleLayerInstanced />
              <MemoizedClouds timeScale={SIMULATED_SECONDS_PER_REAL_SECOND / 60} />

              {/* 季節エフェクト */}
              <MemoizedSeasonalEffects />

              {/* デバッグヘルパー - 削除 */}
              {/* <DebugHelpers enabled={DEBUG_MODE} /> */}
            </Suspense>
            {/* パフォーマンスモニター - データ収集（Canvas内） */}
            {PERFORMANCE_MONITOR && <PerformanceMonitorCollector />}
          </Canvas>
        </SceneErrorBoundary>
        {/* パフォーマンスモニター - 表示（Canvas外） */}
        {PERFORMANCE_MONITOR && !isLoaderVisible && (
          <PerformanceMonitorDisplay enabled={PERFORMANCE_MONITOR} />
        )}
        <UI />
        <MemoizedWindDirectionDisplay windDirection={windDirection} />
        <div
          style={{
            position: "fixed",
            bottom: isMobile
              ? "max(14px, env(safe-area-inset-bottom))"
              : "20px",
            left: isMobile
              ? "max(14px, env(safe-area-inset-left))"
              : "20px",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <BottleButton hasUnread={hasUnread} onClick={handleOpenLetterModal} />
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={isSoundOn ? "環境音をオフにする" : "水辺の環境音をオンにする"}
            aria-pressed={isSoundOn}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              minWidth: "44px",
              minHeight: "44px",
              padding: "0 12px",
              border: isSoundOn
                ? "1px solid rgba(158, 240, 213, 0.48)"
                : "1px solid rgba(255, 255, 255, 0.22)",
              borderRadius: "999px",
              background: isSoundOn
                ? "linear-gradient(135deg, rgba(158, 240, 213, 0.22), rgba(255, 255, 255, 0.1))"
                : "linear-gradient(135deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.08))",
              backdropFilter: "blur(20px) saturate(180%)",
              WebkitBackdropFilter: "blur(20px) saturate(180%)",
              color: "rgba(255, 255, 255, 0.92)",
              fontFamily: "'Shippori Mincho', serif",
              fontSize: "13px",
              letterSpacing: "0.06em",
              boxShadow: "0 8px 28px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.28)",
              cursor: "pointer",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              {isSoundOn ? (
                <>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </>
              ) : (
                <line x1="22" y1="9" x2="16" y2="15" />
              )}
            </svg>
            <span>{isSoundOn ? "音 ON" : "音"}</span>
          </button>
        </div>
        {showGestureHint && (
          <div
            style={{
              position: "fixed",
              bottom: isMobile
                ? "calc(72px + env(safe-area-inset-bottom))"
                : "24px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 90,
              pointerEvents: "none",
              padding: "8px 16px",
              maxWidth: "calc(100vw - 24px)",
              boxSizing: "border-box",
              borderRadius: "999px",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              background: "rgba(10, 28, 40, 0.56)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              color: "rgba(232, 244, 248, 0.92)",
              fontFamily: "'Zen Kaku Gothic New', sans-serif",
              fontSize: "12px",
              letterSpacing: "0.08em",
              whiteSpace: "nowrap",
              boxShadow: "0 6px 20px rgba(0, 0, 0, 0.28)",
            }}
          >
            {isMobile
              ? "指で回して眺める ・ 水面や小瓶をタップ"
              : "ドラッグで回転 ・ 水面や小瓶をクリック"}
          </div>
        )}
        <LetterModal
          isOpen={isLetterOpen}
          currentLetter={currentLetter}
          currentSeason={season}
          currentTimeOfDay={currentTimeOfDay}
          savedLetters={savedLetters}
          castLetters={castLetters}
          onClose={() => setIsLetterOpen(false)}
          onPickAnother={handlePickAnotherLetter}
          onToggleSave={handleToggleSaveLetter}
          onRippleSent={() => {
            setBottleRippleKey((prev) => prev + 1);
            ambientAudio.playDroplet(0.95);
          }}
          onWatchCast={handleWatchCast}
          onCastBottle={handleCastBottle}
          onDeleteCast={handleDeleteCastLetter}
          onSelectFromArchive={(letter) => setCurrentLetter(letter)}
        />
      </div>
  );
};

/**
 * アプリケーションのルートコンポーネント
 * 各種Providerでラップ
 */
function App() {
  return (
    <TimeProvider>
      <SeasonProvider>
        <AppContent />
      </SeasonProvider>
    </TimeProvider>
  );
}

export default App;
