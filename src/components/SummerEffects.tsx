import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useDayPeriod, useSeason } from "../contexts";
import { useThrottledFrame } from "../hooks/useThrottledFrame";
import { createRng, randomBetween } from "@/utils/random";

const SUN_MOTE_COUNT = 26;

/**
 * 夏の追加エフェクト
 * 強い日差しと、昼間の水辺にゆらめく光の粒（陽炎の気配）を表現
 */
const SummerEffects: React.FC = React.memo(() => {
  const { season } = useSeason();
  const isDay = useDayPeriod();
  const motesRef = useRef<THREE.Points>(null);

  const motes = useMemo(() => {
    const rng = createRng(0x7a129e31);
    const positions = new Float32Array(SUN_MOTE_COUNT * 3);
    const basePositions = new Float32Array(SUN_MOTE_COUNT * 3);
    const phases = new Float32Array(SUN_MOTE_COUNT);

    for (let i = 0; i < SUN_MOTE_COUNT; i++) {
      const x = randomBetween(rng, -5.5, 5.5);
      const y = randomBetween(rng, 8.3, 10.6);
      const z = randomBetween(rng, -4.5, 4.5);
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;
      phases[i] = randomBetween(rng, 0, Math.PI * 2);
    }

    return { positions, basePositions, phases };
  }, []);

  useThrottledFrame((state) => {
    if (!motesRef.current || season !== "summer" || !isDay) {
      return;
    }
    const pos = motesRef.current.geometry.attributes.position.array;
    if (!(pos instanceof Float32Array)) {
      return;
    }
    const t = state.clock.elapsedTime;
    for (let i = 0; i < SUN_MOTE_COUNT; i++) {
      const phase = motes.phases[i];
      pos[i * 3] = motes.basePositions[i * 3] + Math.sin(t * 0.45 + phase) * 0.35;
      pos[i * 3 + 1] = motes.basePositions[i * 3 + 1] + Math.sin(t * 0.8 + phase * 1.4) * 0.18;
      pos[i * 3 + 2] = motes.basePositions[i * 3 + 2] + Math.cos(t * 0.38 + phase) * 0.35;
    }
    motesRef.current.geometry.attributes.position.needsUpdate = true;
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

      {/* 昼間の夏にだけ水面へ浮かぶ淡い光の粒 */}
      {isDay && (
        <points ref={motesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={SUN_MOTE_COUNT}
              array={motes.positions}
              itemSize={3}
              args={[motes.positions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#fff6c7"
            size={0.09}
            transparent
            opacity={0.55}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      )}
    </group>
  );
});

export default SummerEffects;
