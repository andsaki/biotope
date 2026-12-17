import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** アニメーション設定 */
interface AnimationConfig {
  /** 漂流アニメーションの所要時間（秒） */
  driftDuration: number;
  /** 漂流の開始位置 */
  startPosition: { x: number; z: number };
}

/** 初回から視界内に収まるデフォルト設定 */
const DEFAULT_CONFIG: AnimationConfig = {
  driftDuration: 8,
  startPosition: { x: -4.2, z: 2.8 },
};

/** 便りを流した直後の再出航開始位置 */
const CAST_START_POSITION = { x: -1.4, z: 1.2 };

/**
 * 瓶の漂流アニメーションを管理するカスタムフック
 * @param targetPosition - 目標位置 [x, y, z]
 * @param config - アニメーション設定（オプション）
 * @param castPulseKey - 便りを流した際に漂流を再開始するためのキー
 * @returns 瓶のグループへの参照
 */
export const useBottleAnimation = (
  targetPosition: [number, number, number],
  config: Partial<AnimationConfig> = {},
  castPulseKey = 0
) => {
  const bottleRef = useRef<THREE.Group>(null);
  const startTimeRef = useRef<number | null>(null);
  const activeStartRef = useRef<{ x: number; z: number }>({
    ...DEFAULT_CONFIG.startPosition,
    ...config.startPosition,
  });

  useEffect(() => {
    if (castPulseKey > 0) {
      startTimeRef.current = null;
      activeStartRef.current = CAST_START_POSITION;
    }
  }, [castPulseKey]);

  const driftDuration = config.driftDuration ?? DEFAULT_CONFIG.driftDuration;

  useFrame((state) => {
    if (!bottleRef.current) return;

    const time = state.clock.elapsedTime;

    if (startTimeRef.current === null) {
      startTimeRef.current = time;
    }

    const elapsedTime = time - startTimeRef.current;
    const driftProgress = Math.min(elapsedTime / driftDuration, 1);
    const easeProgress = 1 - Math.pow(1 - driftProgress, 3);
    const startPos = activeStartRef.current;

    // 位置アニメーション
    const currentX =
      startPos.x + (targetPosition[0] - startPos.x) * easeProgress;
    const currentZ =
      startPos.z + (targetPosition[2] - startPos.z) * easeProgress;

    bottleRef.current.position.x =
      currentX + Math.sin(time * 0.5) * 0.45 * driftProgress;
    bottleRef.current.position.y =
      targetPosition[1] + Math.sin(time * 2) * 0.1;
    bottleRef.current.position.z =
      currentZ + Math.cos(time * 0.3) * 0.45 * driftProgress;

    // 回転アニメーション
    bottleRef.current.rotation.x = Math.sin(time * 0.5) * 0.35;
    bottleRef.current.rotation.z = Math.cos(time * 0.4) * 0.42;
    bottleRef.current.rotation.y = Math.sin(time * 0.3) * 0.3 + time * 0.05;
  });

  return bottleRef;
};
