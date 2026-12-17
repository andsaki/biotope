import { useEffect, useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { useBottleAnimation } from "../../hooks/useBottleAnimation";
import { BottleModel } from "./BottleModel";

/** 漂流瓶のプロパティ */
interface DriftingBottleProps {
  /** 瓶の位置 [x, y, z] */
  position: [number, number, number];
  /** 瓶がクリックされた時のコールバック */
  onOpenBottle?: () => void;
  /** 未読の便りがあるか */
  hasUnread?: boolean;
  /** 便りを流した際に漂流アニメーションを再起動するキー */
  castPulseKey?: number;
  /** 波紋エフェクトを発生させるキー */
  rippleTriggerKey?: number;
  /** モーダルが開いているか */
  isModalOpen?: boolean;
}

/**
 * 水面に漂う瓶のコンポーネント
 * クリック/タップすると「海からの便り」モーダルを開く
 */
export const DriftingBottle = ({
  position,
  onOpenBottle,
  hasUnread = false,
  castPulseKey = 0,
  rippleTriggerKey = 0,
  isModalOpen = false,
}: DriftingBottleProps) => {
  const [hovered, setHovered] = useState(false);

  const bottleRef = useBottleAnimation(position, {}, castPulseKey);

  useEffect(() => {
    if (isModalOpen) {
      setHovered(false);
    }
  }, [isModalOpen]);

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    // カメラドラッグ終点の誤タップを防止
    if (e.delta > 5) return;
    e.stopPropagation();
    onOpenBottle?.();
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== "mouse") return;
    setHovered(true);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== "mouse") return;
    setHovered(false);
  };

  return (
    <group
      ref={bottleRef}
      position={position}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <BottleModel
        hovered={hovered}
        hasUnread={hasUnread}
        rippleTriggerKey={rippleTriggerKey + castPulseKey}
      />
    </group>
  );
};
