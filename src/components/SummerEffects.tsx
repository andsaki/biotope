import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useSeason } from "../contexts/SeasonContext";
import { useDayPeriod } from "../contexts/TimeContext";
import { useThrottledFrame } from "../hooks/useThrottledFrame";

const FIREFLY_COUNT = 22;

/**
 * 夏の追加エフェクト
 * 夏の強い日差しと、夕暮れ〜夜に水面を舞うホタルを表現
 */
const SummerEffects: React.FC = React.memo(() => {
  const { season } = useSeason();
  const isDay = useDayPeriod();
  const pointsRef = useRef<THREE.Points>(null);

  const fireflies = useMemo(() => {
    const positions = new Float32Array(FIREFLY_COUNT * 3);
    const phases = new Float32Array(FIREFLY_COUNT);

    for (let i = 0; i < FIREFLY_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8.5;
      positions[i * 3 + 1] = 8.4 + Math.random() * 1.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.5;
      phases[i] = Math.random() * Math.PI * 2;
    }

    return { positions, phases };
  }, []);

  const basePositions = useMemo(
    () => new Float32Array(fireflies.positions),
    [fireflies.positions]
  );

  useThrottledFrame((state) => {
    if (!pointsRef.current || season !== "summer") return;
    const t = state.clock.elapsedTime;
    const pos = pointsRef.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < FIREFLY_COUNT; i++) {
      const phase = fireflies.phases[i];
      pos[i * 3] = basePositions[i * 3] + Math.sin(t * 0.6 + phase) * 0.45;
      pos[i * 3 + 1] = basePositions[i * 3 + 1] + Math.sin(t * 1.1 + phase * 1.7) * 0.22;
      pos[i * 3 + 2] = basePositions[i * 3 + 2] + Math.cos(t * 0.5 + phase) * 0.45;
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  }, 30);

  if (season !== "summer") {
    return null;
  }

  return (
    <group>
      {/* 夏の追加照明（控えめ） */}
      <pointLight
        position={[0, 15, 0]}
        intensity={0.2}
        color="#FFEB3B"
        distance={30}
      />

      {/* 夏のホタル（夜間は明るく、昼間も淡く点滅） */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={FIREFLY_COUNT}
            array={fireflies.positions}
            itemSize={3}
            args={[fireflies.positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#d8ff85"
          size={isDay ? 0.08 : 0.14}
          transparent
          opacity={isDay ? 0.35 : 0.88}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
});

export default SummerEffects;
