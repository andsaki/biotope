import React from "react";
import { tokens } from "@/styles/tokens";

interface SceneErrorBoundaryProps {
  children: React.ReactNode;
  onError?: () => void;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
}

/**
 * 3D描画（WebGL / Three.js）が利用できない・エラーを起こした際に
 * 真っ暗な画面に落とさず、静かな水辺のフォールバック画面を表示する境界コンポーネント
 */
export class SceneErrorBoundary extends React.Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  constructor(props: SceneErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error("[SceneErrorBoundary] 3D scene failed to render:", error);
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "20px",
            padding: "24px",
            boxSizing: "border-box",
            background:
              "radial-gradient(ellipse at 30% 25%, rgba(30, 68, 56, 0.55) 0%, transparent 55%), radial-gradient(ellipse at 70% 75%, rgba(255, 215, 102, 0.14) 0%, transparent 50%), linear-gradient(180deg, #0a1520 0%, #0f2520 65%, #12301d 100%)",
            color: "#f4edd8",
            fontFamily: tokens.typography.fontFamily.serif,
            textAlign: "center",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "clamp(26px, 6vw, 44px)",
              letterSpacing: "0.22em",
              textIndent: "0.22em",
              color: "#ffe4a8",
              textShadow: "0 0 28px rgba(255, 215, 102, 0.4)",
            }}
          >
            水辺の四季
          </p>
          <p
            style={{
              margin: 0,
              maxWidth: "360px",
              fontSize: "14px",
              lineHeight: 1.9,
              letterSpacing: "0.06em",
              color: "rgba(244, 237, 216, 0.82)",
            }}
          >
            この環境では 3D の水面を開けませんでした。
            <br />
            再読み込みすると復帰する場合があります。
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              minHeight: "44px",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(255, 228, 168, 0.45)",
              background: "rgba(255, 228, 168, 0.12)",
              color: "#fff5da",
              fontFamily: tokens.typography.fontFamily.serif,
              fontSize: "14px",
              letterSpacing: "0.1em",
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
