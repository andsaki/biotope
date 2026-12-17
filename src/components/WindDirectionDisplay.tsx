import React from 'react';
import { tokens } from '@/styles/tokens';
import { useIsMobile } from '@/hooks/useIsMobile';

/** 風向き表示コンポーネントのプロパティ */
interface WindDirectionDisplayProps {
  /** 風向き（北/東/南/西） */
  windDirection: "North" | "East" | "South" | "West";
}

/** 風向きと表示情報のマッピング */
const windDirectionMap = {
  North: { rotation: 0, label: '北', kanji: '北' },
  East: { rotation: 90, label: '東', kanji: '東' },
  South: { rotation: 180, label: '南', kanji: '南' },
  West: { rotation: 270, label: '西', kanji: '西' },
};

/**
 * 風向きコンパス表示コンポーネント
 * 現在の風向きを視覚的に表示
 * @param props - コンポーネントのプロパティ
 */
const WindDirectionDisplay: React.FC<WindDirectionDisplayProps> = ({ windDirection }) => {
  const { rotation, kanji } = windDirectionMap[windDirection];
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 'max(12px, env(safe-area-inset-top))',
          left: 'max(12px, env(safe-area-inset-left))',
          zIndex: tokens.zIndex.ui,
          pointerEvents: 'none',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          minHeight: '40px',
          padding: '6px 12px',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '999px',
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.06))',
          backdropFilter: 'blur(16px) saturate(160%)',
          WebkitBackdropFilter: 'blur(16px) saturate(160%)',
          boxShadow: '0 6px 20px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
          fontFamily: tokens.typography.fontFamily.serif,
          color: 'rgba(255, 255, 255, 0.94)',
        }}
      >
        <div
          style={{
            width: '18px',
            height: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `rotate(${rotation}deg)`,
            transition: tokens.transitions.slow,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 40 40" aria-hidden="true">
            <path
              d="M 20 4 L 27 24 L 20 19 L 13 24 Z"
              fill="#FF7A7A"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          </svg>
        </div>
        <span style={{ fontSize: '13.5px', fontWeight: 500, letterSpacing: '0.08em' }}>
          {kanji}の風
        </span>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: tokens.positioning.pc.top,
        left: tokens.positioning.pc.left,
        zIndex: tokens.zIndex.ui,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: tokens.spacing.md,
        padding: tokens.spacing.lg,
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
      {/* コンパス本体 */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: tokens.componentSizes.pc.compass,
          height: tokens.componentSizes.pc.compass,
        }}
      >
        {/* 外側のリング */}
        <div
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            borderRadius: tokens.radius.full,
            background: 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.08) 100%)',
            boxShadow: `
              inset 0 2px 4px rgba(255, 255, 255, 0.3),
              inset 0 -2px 4px rgba(0, 0, 0, 0.2),
              0 4px 12px rgba(0, 0, 0, 0.3)
            `,
          }}
        >
          {/* 方位マーク */}
          <div
            style={{
              position: 'absolute',
              top: '5px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontFamily: tokens.typography.fontFamily.display,
              fontSize: '15px',
              fontWeight: 600,
              color: 'rgba(255, 255, 255, 0.95)',
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.5), 0 0 8px rgba(255, 255, 255, 0.2)',
            }}
          >
            N
          </div>
          <div
            style={{
              position: 'absolute',
              top: '50%',
              right: '8px',
              transform: 'translateY(-50%)',
              fontFamily: tokens.typography.fontFamily.display,
              fontSize: '13px',
              fontWeight: 500,
              color: 'rgba(255, 255, 255, 0.85)',
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.5)',
            }}
          >
            E
          </div>
          <div
            style={{
              position: 'absolute',
              bottom: '5px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontFamily: tokens.typography.fontFamily.display,
              fontSize: '13px',
              fontWeight: 500,
              color: 'rgba(255, 255, 255, 0.85)',
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.5)',
            }}
          >
            S
          </div>
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '8px',
              transform: 'translateY(-50%)',
              fontFamily: tokens.typography.fontFamily.display,
              fontSize: '13px',
              fontWeight: 500,
              color: 'rgba(255, 255, 255, 0.85)',
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.5)',
            }}
          >
            W
          </div>
        </div>

        {/* 中央の風向き矢印 */}
        <div
          style={{
            position: 'absolute',
            width: '40px',
            height: '40px',
            filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))',
            transform: `rotate(${rotation}deg)`,
            transition: tokens.transitions.slow,
          }}
        >
          <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
            <defs>
              <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#FF6B6B', stopOpacity: 1 }} />
                <stop offset="100%" style={{ stopColor: '#EE5A6F', stopOpacity: 1 }} />
              </linearGradient>
            </defs>
            <path
              d="M 20 5 L 25 20 L 20 17 L 15 20 Z"
              fill="url(#arrowGradient)"
              stroke="#fff"
              strokeWidth="1"
            />
          </svg>
        </div>

        {/* 中央の点 */}
        <div
          style={{
            position: 'absolute',
            zIndex: tokens.zIndex.dropdown,
            width: '10px',
            height: '10px',
            borderRadius: tokens.radius.full,
            background: 'radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.5))',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.5)',
          }}
        />
      </div>

      {/* 風向き表示 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: tokens.spacing.xs,
          fontFamily: tokens.typography.fontFamily.serif,
        }}
      >
        <span
          style={{
            fontSize: '22px',
            fontWeight: 500,
            color: 'rgba(255, 255, 255, 0.95)',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.4)',
          }}
        >
          {kanji}
        </span>
        <span
          style={{
            fontSize: '14px',
            fontWeight: 300,
            color: 'rgba(255, 255, 255, 0.8)',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
          }}
        >
          の風
        </span>
      </div>
    </div>
  );
};

export default WindDirectionDisplay;
