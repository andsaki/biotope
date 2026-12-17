import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSeason } from "../contexts/SeasonContext";
import { useDayPeriod } from "../contexts/TimeContext";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useModelScene } from "../hooks/useModelScene";
import {
  NORMAL_FISH_COUNT,
  FLATFISH_COUNT,
  FISH_SPEED,
  FISH_COLOR,
  NORMAL_FISH_SPAWN,
  NORMAL_FISH_SPEED_VARIATION,
  NORMAL_FISH_SIZE_MIN,
  NORMAL_FISH_SIZE_VARIATION,
  FLATFISH_GROUND_Y,
  FLATFISH_SPEED,
  FLATFISH_SIZE_MIN,
  FLATFISH_SIZE_VARIATION,
  FLATFISH_WAIT_TIME_MIN,
  FLATFISH_WAIT_TIME_VARIATION,
  FLATFISH_MOVE_TIME_MIN,
  FLATFISH_MOVE_TIME_VARIATION,
  FISH_MOVEMENT,
  FISH_BOUNDARY,
  FISH_MODEL_SCALE,
  FISH_MODEL_ROTATION,
  FLATFISH_OPACITY,
} from "../constants/fish";

/** 魚の種類 */
type FishType = "normal" | "flatfish";

/** 魚の状態データ */
interface Fish {
  /** 魚のID */
  id: number;
  /** X座標 */
  x: number;
  /** Y座標 */
  y: number;
  /** Z座標 */
  z: number;
  /** 移動速度 */
  speed: number;
  /** X方向の移動方向 */
  directionX: number;
  /** Y方向の移動方向 */
  directionY: number;
  /** キャッシュされた cos(directionX) */
  cosX: number;
  /** キャッシュされた sin(directionX) */
  sinX: number;
  /** キャッシュされた sin(directionY) */
  sinY: number;
  /** 魚の色 */
  color: string;
  /** 魚のサイズ */
  size: number;
  /** メッシュスケール */
  scale: [number, number, number];
  /** 魚の種類 */
  type: FishType;
  /** フラットフィッシュの待機時間（秒） */
  waitTime?: number;
  /** フラットフィッシュが移動中かどうか */
  isMoving?: boolean;
}

interface ClonedFlatfishEntry {
  scene: THREE.Group;
  materials: THREE.Material[];
}

const NORMAL_FISH_ROTATION: [number, number, number] = [FISH_MODEL_ROTATION.NORMAL, 0, 0];
const FLATFISH_ROTATION: [number, number, number] = [FISH_MODEL_ROTATION.FLATFISH, 0, 0];

const updateFishDirectionX = (fish: Fish, directionX: number) => {
  fish.directionX = directionX;
  fish.cosX = Math.cos(directionX);
  fish.sinX = Math.sin(directionX);
};

const updateFishDirectionY = (fish: Fish, directionY: number) => {
  fish.directionY = directionY;
  fish.sinY = Math.sin(directionY);
};

const getFlatfishOpacity = (isDay: boolean, isMoving: boolean): number => {
  if (!isDay) return FLATFISH_OPACITY.NIGHT;
  return isMoving ? FLATFISH_OPACITY.MOVING_DAY : FLATFISH_OPACITY.WAITING_DAY;
};

const applyMaterialsOpacity = (materials: THREE.Material[], opacity: number) => {
  for (let i = 0; i < materials.length; i++) {
    materials[i].opacity = opacity;
  }
};

/**
 * 魚群の管理コンポーネント
 * 季節に応じた色と速度で複数の魚をアニメーション
 */
const FishManager: React.FC = () => {
  const { season } = useSeason();
  const isDay = useDayPeriod();
  const isDayRef = useRef(isDay);
  const [fishList, setFishList] = useState<Fish[]>([]);

  useEffect(() => {
    isDayRef.current = isDay;
  }, [isDay]);

  useEffect(() => {
    // 季節に基づいて魚を初期化する
    const newFishList: Fish[] = [];
    let fishSpeed: number;
    let fishColor: string;

    switch (season) {
      case "spring":
        fishSpeed = FISH_SPEED.SPRING;
        fishColor = FISH_COLOR.SPRING;
        break;
      case "summer":
        fishSpeed = FISH_SPEED.SUMMER;
        fishColor = FISH_COLOR.SUMMER;
        break;
      case "autumn":
        fishSpeed = FISH_SPEED.AUTUMN;
        fishColor = FISH_COLOR.AUTUMN;
        break;
      case "winter":
        fishSpeed = FISH_SPEED.WINTER;
        fishColor = FISH_COLOR.WINTER;
        break;
      default:
        fishSpeed = FISH_SPEED.DEFAULT;
        fishColor = FISH_COLOR.DEFAULT;
    }

    // 通常の魚を追加
    for (let i = 0; i < NORMAL_FISH_COUNT; i++) {
      const size = NORMAL_FISH_SIZE_MIN + Math.random() * NORMAL_FISH_SIZE_VARIATION;
      const scaledSize = size * FISH_MODEL_SCALE.NORMAL;
      const directionX = Math.random() * Math.PI * 2;
      const directionY = Math.random() * Math.PI * 2;
      newFishList.push({
        id: i,
        x: Math.random() * (NORMAL_FISH_SPAWN.X_MAX - NORMAL_FISH_SPAWN.X_MIN) + NORMAL_FISH_SPAWN.X_MIN,
        y: Math.random() * (NORMAL_FISH_SPAWN.Y_MAX - NORMAL_FISH_SPAWN.Y_MIN) + NORMAL_FISH_SPAWN.Y_MIN,
        z: Math.random() * (NORMAL_FISH_SPAWN.Z_MAX - NORMAL_FISH_SPAWN.Z_MIN) + NORMAL_FISH_SPAWN.Z_MIN,
        speed: fishSpeed + (Math.random() * NORMAL_FISH_SPEED_VARIATION - NORMAL_FISH_SPEED_VARIATION / 2),
        directionX,
        directionY,
        cosX: Math.cos(directionX),
        sinX: Math.sin(directionX),
        sinY: Math.sin(directionY),
        color: fishColor,
        size,
        scale: [scaledSize, scaledSize, scaledSize],
        type: "normal",
      });
    }

    // フラットフィッシュ（底生魚）を追加
    for (let i = 0; i < FLATFISH_COUNT; i++) {
      const size = FLATFISH_SIZE_MIN + Math.random() * FLATFISH_SIZE_VARIATION;
      const scaledSize = size * FISH_MODEL_SCALE.FLATFISH;
      const directionX = Math.random() * Math.PI * 2;
      newFishList.push({
        id: NORMAL_FISH_COUNT + i,
        x: Math.random() * (NORMAL_FISH_SPAWN.X_MAX - NORMAL_FISH_SPAWN.X_MIN) + NORMAL_FISH_SPAWN.X_MIN,
        y: FLATFISH_GROUND_Y,
        z: Math.random() * (NORMAL_FISH_SPAWN.Z_MAX - NORMAL_FISH_SPAWN.Z_MIN) + NORMAL_FISH_SPAWN.Z_MIN,
        speed: FLATFISH_SPEED,
        directionX,
        directionY: 0,
        cosX: Math.cos(directionX),
        sinX: Math.sin(directionX),
        sinY: 0,
        color: fishColor,
        size,
        scale: [scaledSize, scaledSize, scaledSize],
        type: "flatfish",
        waitTime: FLATFISH_WAIT_TIME_MIN + Math.random() * FLATFISH_WAIT_TIME_VARIATION,
        isMoving: false,
      });
    }
    setFishList(newFishList);
  }, [season]);

  const timeRef = useRef(0);

  const normalFishScene = useModelScene("normalFish");
  const flatfishScene = useModelScene("flatfish");

  // モデルのクローンを事前に作成してパフォーマンス向上
  const normalFishClones = useMemo(() => {
    return Array.from({ length: NORMAL_FISH_COUNT }, () => normalFishScene.clone());
  }, [normalFishScene]);

  const flatfishEntries = useMemo<ClonedFlatfishEntry[]>(() => {
    return Array.from({ length: FLATFISH_COUNT }, () => {
      const scene = flatfishScene.clone();
      const materials: THREE.Material[] = [];

      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          if (Array.isArray(mesh.material)) {
            const clonedMats = mesh.material.map((mat) => {
              const cloned = mat.clone();
              cloned.transparent = true;
              materials.push(cloned);
              return cloned;
            });
            mesh.material = clonedMats;
          } else if (mesh.material) {
            const cloned = mesh.material.clone();
            cloned.transparent = true;
            materials.push(cloned);
            mesh.material = cloned;
          }
        }
      });

      return { scene, materials };
    });
  }, [flatfishScene]);

  useEffect(() => {
    return () => {
      for (let i = 0; i < flatfishEntries.length; i++) {
        const mats = flatfishEntries[i].materials;
        for (let j = 0; j < mats.length; j++) {
          mats[j].dispose();
        }
      }
    };
  }, [flatfishEntries]);

  useEffect(() => {
    for (let i = 0; i < FLATFISH_COUNT; i++) {
      const fish = fishList[NORMAL_FISH_COUNT + i];
      const entry = flatfishEntries[i];
      if (!fish || !entry) continue;
      applyMaterialsOpacity(entry.materials, getFlatfishOpacity(isDay, fish.isMoving ?? false));
    }
  }, [isDay, fishList, flatfishEntries]);

  // 各魚の位置を動的に更新するための参照を作成する
  const fishRefs = useRef<THREE.Group[]>([]);

  // useFrameを1つに統合してパフォーマンス向上
  // 状態更新を排除し、refのみを更新することで再レンダリングを削減
  useFrame((_, delta) => {
    timeRef.current += delta;
    const frameStep = delta * FISH_MOVEMENT.FRAME_MULTIPLIER;

    // fishListの参照を直接変更（再レンダリングを避ける）
    for (let index = 0; index < fishList.length; index++) {
      const fish = fishList[index];

      // フラットフィッシュ：カレイらしい「待機→瞬間移動→待機」の動き
      if (fish.type === "flatfish") {
        let newWaitTime = fish.waitTime ?? 0;
        const wasMoving = fish.isMoving ?? false;
        let newIsMoving = wasMoving;
        let newX = fish.x;
        let newZ = fish.z;
        const newY = FLATFISH_GROUND_Y;

        newWaitTime -= delta;

        if (newWaitTime <= 0) {
          if (!newIsMoving) {
            // 待機終了 → 移動開始
            newIsMoving = true;
            updateFishDirectionX(fish, Math.random() * Math.PI * 2);
            newWaitTime = FLATFISH_MOVE_TIME_MIN + Math.random() * FLATFISH_MOVE_TIME_VARIATION;
          } else {
            // 移動終了 → 待機開始（砂に擬態）
            newIsMoving = false;
            newWaitTime = FLATFISH_WAIT_TIME_MIN + Math.random() * FLATFISH_WAIT_TIME_VARIATION;
          }
        }

        if (newIsMoving !== wasMoving) {
          const entry = flatfishEntries[index - NORMAL_FISH_COUNT];
          if (entry) {
            applyMaterialsOpacity(entry.materials, getFlatfishOpacity(isDayRef.current, newIsMoving));
          }
        }

        // 移動中のみ位置を更新
        if (newIsMoving) {
          const distance = fish.speed * frameStep;
          newX = fish.x + fish.cosX * distance;
          newZ = fish.z + fish.sinX * distance;

          // 境界チェック
          if (newX < FISH_BOUNDARY.X_MIN || newX > FISH_BOUNDARY.X_MAX) {
            updateFishDirectionX(fish, Math.PI - fish.directionX);
            newX = Math.max(FISH_BOUNDARY.X_MIN, Math.min(FISH_BOUNDARY.X_MAX, newX));
          }
          if (newZ < FISH_BOUNDARY.Z_MIN || newZ > FISH_BOUNDARY.Z_MAX) {
            updateFishDirectionX(fish, Math.PI - fish.directionX);
            newZ = Math.max(FISH_BOUNDARY.Z_MIN, Math.min(FISH_BOUNDARY.Z_MAX, newZ));
          }
        }

        // データを直接変更
        fish.x = newX;
        fish.y = newY;
        fish.z = newZ;
        fish.waitTime = newWaitTime;
        fish.isMoving = newIsMoving;

        // 参照も同時に更新
        const ref = fishRefs.current[index];
        if (ref) {
          ref.position.set(newX, newY, newZ);
          ref.rotation.set(0, fish.directionX, 0);
        }
        continue;
      }

      // 通常の魚：従来通りの動き
      const distance = fish.speed * frameStep;
      let newX = fish.x + fish.cosX * distance;
      let newY = fish.y + fish.sinY * distance;
      let newZ = fish.z + fish.sinX * FISH_MOVEMENT.Z_DRIFT_DAMPING * distance;
      newZ = Math.max(FISH_BOUNDARY.Z_MIN, Math.min(FISH_BOUNDARY.Z_MAX, newZ));

      // 通常の魚：泳ぐ動きを模倣するためにわずかな垂直振動を追加する
      newY +=
        Math.sin(timeRef.current * FISH_MOVEMENT.SWIM_OSCILLATION_SPEED + fish.id) *
        FISH_MOVEMENT.SWIM_OSCILLATION_AMPLITUDE;

      // 境界チェック
      if (newX < FISH_BOUNDARY.X_MIN || newX > FISH_BOUNDARY.X_MAX) {
        updateFishDirectionX(fish, Math.PI - fish.directionX);
        newX = Math.max(FISH_BOUNDARY.X_MIN, Math.min(FISH_BOUNDARY.X_MAX, newX));
      }
      if (newY < FISH_BOUNDARY.Y_MIN || newY > FISH_BOUNDARY.Y_MAX) {
        updateFishDirectionY(fish, -fish.directionY);
        newY = Math.max(FISH_BOUNDARY.Y_MIN, Math.min(FISH_BOUNDARY.Y_MAX, newY));
      }
      if (newZ < FISH_BOUNDARY.Z_MIN || newZ > FISH_BOUNDARY.Z_MAX) {
        updateFishDirectionX(fish, Math.PI - fish.directionX);
        newZ = Math.max(FISH_BOUNDARY.Z_MIN, Math.min(FISH_BOUNDARY.Z_MAX, newZ));
      }

      // ランダムな方向変更
      if (Math.random() < FISH_MOVEMENT.DIRECTION_CHANGE_PROBABILITY) {
        updateFishDirectionX(
          fish,
          fish.directionX +
            Math.random() * FISH_MOVEMENT.DIRECTION_CHANGE_ANGLE_RANGE -
            FISH_MOVEMENT.DIRECTION_CHANGE_ANGLE_OFFSET
        );
        updateFishDirectionY(
          fish,
          fish.directionY +
            Math.random() * FISH_MOVEMENT.DIRECTION_CHANGE_ANGLE_RANGE -
            FISH_MOVEMENT.DIRECTION_CHANGE_ANGLE_OFFSET
        );
      }

      // データを直接変更
      fish.x = newX;
      fish.y = newY;
      fish.z = newZ;

      // 参照も同時に更新
      const ref = fishRefs.current[index];
      if (ref) {
        ref.position.set(newX, newY, newZ);
        ref.rotation.set(0, fish.directionX + FISH_MODEL_ROTATION.DIRECTION_OFFSET, 0);
      }
    }
  });

  // デバッグのために位置をログする（コメントアウト）
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     if (fishList.length > 0) {
  //       console.log(
  //         "Fish positions:",
  //         fishList.map((f) => ({ x: f.x, y: f.y, z: f.z }))
  //       );
  //     }
  //   }, 2000);
  //   return () => clearInterval(interval);
  // }, [fishList]);

  return (
    <group>
      {fishList.map((fish, index) => {
        const isFlatfish = fish.type === "flatfish";
        const clonedModel = isFlatfish
          ? flatfishEntries[index - NORMAL_FISH_COUNT].scene
          : normalFishClones[index];

        return (
          <group
            key={fish.id}
            ref={(el) => {
              if (el) {
                fishRefs.current[index] = el as THREE.Group;
                // 初期位置を設定（一度だけ）
                if (el.position.x === 0 && el.position.y === 0 && el.position.z === 0) {
                  el.position.set(fish.x, fish.y, fish.z);
                  el.rotation.set(
                    0,
                    fish.directionX + (isFlatfish ? 0 : FISH_MODEL_ROTATION.DIRECTION_OFFSET),
                    0
                  );
                }
              }
            }}
          >
            <primitive
              object={clonedModel}
              scale={fish.scale}
              rotation={isFlatfish ? FLATFISH_ROTATION : NORMAL_FISH_ROTATION}
            />
          </group>
        );
      })}
    </group>
  );
};

export default React.memo(FishManager);
