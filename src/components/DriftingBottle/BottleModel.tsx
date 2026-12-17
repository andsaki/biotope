import { memo, useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDayPeriod } from "../../contexts/TimeContext";

/** 瓶モデルのプロパティ */
interface BottleModelProps {
  /** ホバー状態 */
  hovered: boolean;
  /** 未読の便りがあるか */
  hasUnread?: boolean;
  /** 波紋演出トリガーキー */
  rippleTriggerKey?: number;
}

/** 瓶の色定義 */
const BOTTLE_COLORS = {
  glass: "#88ccaa",
  cork: "#d4a574",
  paper: "#f5e6d3",
  highlight: "#ffffff",
};

/** モバイル負荷を抑えた軽量ガラス素材のプロパティ */
const GLASS_MATERIAL = {
  transparent: true,
  opacity: 0.54,
  roughness: 0.08,
  metalness: 0.05,
  clearcoat: 1.0,
  clearcoatRoughness: 0.08,
};

/**
 * 漂流瓶の3Dモデル
 * @param props - コンポーネントのプロパティ
 */
export const BottleModel = memo(
  ({ hovered, hasUnread = false, rippleTriggerKey = 0 }: BottleModelProps) => {
    const isDay = useDayPeriod();
    const rippleMeshRef = useRef<THREE.Mesh>(null);
    const rippleMatRef = useRef<THREE.MeshBasicMaterial>(null);
    const rippleProgressRef = useRef<number>(1);

    useEffect(() => {
      if (rippleTriggerKey > 0) {
        rippleProgressRef.current = 0;
      }
    }, [rippleTriggerKey]);

    useFrame((_, delta) => {
      const mesh = rippleMeshRef.current;
      const mat = rippleMatRef.current;
      if (!mesh || !mat) return;

      if (rippleProgressRef.current < 1) {
        rippleProgressRef.current = Math.min(1, rippleProgressRef.current + delta * 0.65);
        const p = rippleProgressRef.current;
        const scale = 1 + p * 3.8;
        mesh.scale.set(scale, scale, 1);
        mat.opacity = (1 - p) * 0.72;
        mesh.visible = true;
      } else {
        mesh.visible = false;
      }
    });

    // 夜間の発光強度（0.0～1.0）
    const glowIntensity = isDay ? (hasUnread ? 0.14 : 0) : hasUnread ? 0.48 : 0.32;
    const glowColor = "#88ffcc";

    return (
      <>
        {/* タップしやすい不可視の当たり判定スフィア */}
        <mesh>
          <sphereGeometry args={[0.58, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* 夜間の発光エフェクト（PointLight） */}
        {!isDay && (
          <pointLight
            position={[0, 0, 0]}
            color={glowColor}
            intensity={1.5}
            distance={2}
            decay={2}
          />
        )}

        {/* 瓶の本体 */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.15, 0.12, 0.8, 16]} />
          <meshPhysicalMaterial
            color={BOTTLE_COLORS.glass}
            {...GLASS_MATERIAL}
            emissive={glowColor}
            emissiveIntensity={glowIntensity}
          />
        </mesh>

        {/* 瓶の首 */}
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.08, 0.12, 0.3, 16]} />
          <meshPhysicalMaterial
            color={BOTTLE_COLORS.glass}
            {...GLASS_MATERIAL}
            emissive={glowColor}
            emissiveIntensity={glowIntensity}
          />
        </mesh>

        {/* コルク栓 */}
        <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.09, 0.09, 0.15, 16]} />
          <meshStandardMaterial color={BOTTLE_COLORS.cork} roughness={0.8} />
        </mesh>

        {/* 中の便箋（巻いた紙） */}
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 6]}>
          <cylinderGeometry args={[0.05, 0.05, 0.5, 16]} />
          <meshStandardMaterial color={BOTTLE_COLORS.paper} roughness={0.6} />
        </mesh>

        {/* 未読・ホバー時の水面ガイドリング */}
        {(hovered || hasUnread) && (
          <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.28, 0.35, 24]} />
            <meshBasicMaterial
              color={glowColor}
              transparent
              opacity={hovered ? 0.65 : 0.36}
            />
          </mesh>
        )}

        {/* 波紋を返す／流した時の拡大リング */}
        <mesh
          ref={rippleMeshRef}
          position={[0, -0.12, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          visible={false}
        >
          <ringGeometry args={[0.32, 0.4, 32]} />
          <meshBasicMaterial
            ref={rippleMatRef}
            color="#bceeff"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* ホバー時のハイライト */}
        {hovered && (
          <mesh>
            <cylinderGeometry args={[0.16, 0.13, 0.85, 16]} />
            <meshBasicMaterial
              color={BOTTLE_COLORS.highlight}
              transparent
              opacity={0.2}
              wireframe
            />
          </mesh>
        )}
      </>
    );
  }
);

BottleModel.displayName = "BottleModel";
