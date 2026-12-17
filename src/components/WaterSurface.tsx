import React, { useRef, useMemo } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { useThrottledFrame } from "../hooks/useThrottledFrame";
import {
  WATER_SURFACE_Y,
  WATER_SURFACE_Y_AMPLITUDE,
  WATER_SURFACE_Y_FREQUENCY,
  WATER_SURFACE_SCALE_X,
  WATER_SURFACE_SCALE_Y,
  WATER_SURFACE_SCALE_Z,
  WATER_SURFACE_SEGMENTS,
  WATER_WAVE_FREQUENCY,
  WATER_WAVE_TIME_SCALE,
  WATER_WAVE_AMPLITUDE,
  WATER_COLOR,
  WATER_OPACITY,
  WATER_METALNESS,
  WATER_ROUGHNESS,
  WATER_ENV_MAP_INTENSITY,
} from "../constants/waterSurface";

const MAX_TAP_RIPPLES = 4;

interface TapRippleState {
  active: boolean;
  progress: number;
  x: number;
  z: number;
}

interface WaterSurfaceProps {
  onWaterTap?: () => void;
}

/**
 * 水面コンポーネント
 * 波紋アニメーションと光の反射、タップ時の水紋リアクションを提供
 */
const WaterSurface: React.FC<WaterSurfaceProps> = ({ onWaterTap }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const geometryRef = useRef<THREE.PlaneGeometry>(null!);
  const rippleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const rippleMaterialsRef = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const ripplesRef = useRef<TapRippleState[]>(
    Array.from({ length: MAX_TAP_RIPPLES }, () => ({
      active: false,
      progress: 1,
      x: 0,
      z: 0,
    }))
  );
  const nextRippleIndexRef = useRef(0);

  // マテリアルをメモ化してパフォーマンス向上
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: WATER_COLOR,
        transparent: true,
        opacity: WATER_OPACITY,
        side: THREE.DoubleSide,
        metalness: WATER_METALNESS,
        roughness: WATER_ROUGHNESS,
        envMapIntensity: WATER_ENV_MAP_INTENSITY,
      }),
    []
  );

  const handleWaterClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 5) return;
    const idx = nextRippleIndexRef.current;
    nextRippleIndexRef.current = (idx + 1) % MAX_TAP_RIPPLES;
    ripplesRef.current[idx] = {
      active: true,
      progress: 0,
      x: e.point.x,
      z: e.point.z,
    };
    onWaterTap?.();
  };

  useThrottledFrame((state) => {
    if (!meshRef.current || !geometryRef.current) return;

    const time = state.clock.getElapsedTime();
    meshRef.current.position.y =
      WATER_SURFACE_Y + Math.sin(time * WATER_SURFACE_Y_FREQUENCY) * WATER_SURFACE_Y_AMPLITUDE;

    const positions = geometryRef.current.attributes.position.array as Float32Array;
    const width = WATER_SURFACE_SCALE_X;
    const height = WATER_SURFACE_SCALE_Y;
    const segments = WATER_SURFACE_SEGMENTS;
    const timeScale = time * WATER_WAVE_TIME_SCALE;

    for (let i = 0; i <= segments; i++) {
      const x = (i / segments - 0.5) * width;
      const sinX = Math.sin(x * WATER_WAVE_FREQUENCY + timeScale);

      for (let j = 0; j <= segments; j++) {
        const index = (i * (segments + 1) + j) * 3 + 2;
        const y = (j / segments - 0.5) * height;
        positions[index] =
          sinX * Math.cos(y * WATER_WAVE_FREQUENCY + timeScale) * WATER_WAVE_AMPLITUDE;
      }
    }
    geometryRef.current.attributes.position.needsUpdate = true;
  }, 30);

  useFrame((_, delta) => {
    const baseSurfaceY = meshRef.current ? meshRef.current.position.y : WATER_SURFACE_Y;
    for (let i = 0; i < MAX_TAP_RIPPLES; i++) {
      const ripple = ripplesRef.current[i];
      const mesh = rippleRefs.current[i];
      const mat = rippleMaterialsRef.current[i];
      if (!mesh || !mat) continue;

      if (ripple.active) {
        ripple.progress = Math.min(1, ripple.progress + delta * 0.7);
        const p = ripple.progress;
        const scale = 0.4 + p * 3.6;
        mesh.position.set(ripple.x, baseSurfaceY + 0.08, ripple.z);
        mesh.scale.set(scale, scale, 1);
        mat.opacity = (1 - p) * 0.58;
        mesh.visible = true;
        if (p >= 1) {
          ripple.active = false;
        }
      } else {
        mesh.visible = false;
      }
    }
  });

  return (
    <>
      <mesh
        ref={meshRef}
        position={[0, WATER_SURFACE_Y, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[WATER_SURFACE_SCALE_X, WATER_SURFACE_SCALE_Y, WATER_SURFACE_SCALE_Z]}
        receiveShadow={true}
        onClick={handleWaterClick}
      >
        <planeGeometry ref={geometryRef} args={[1, 1, WATER_SURFACE_SEGMENTS, WATER_SURFACE_SEGMENTS]} />
        <primitive object={material} attach="material" />
      </mesh>

      {Array.from({ length: MAX_TAP_RIPPLES }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            rippleRefs.current[i] = el;
          }}
          rotation={[-Math.PI / 2, 0, 0]}
          visible={false}
        >
          <ringGeometry args={[0.25, 0.31, 32]} />
          <meshBasicMaterial
            ref={(el) => {
              rippleMaterialsRef.current[i] = el;
            }}
            color="#d8f4ff"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </>
  );
};

export default React.memo(WaterSurface);
