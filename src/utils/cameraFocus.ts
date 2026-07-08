// ============================================================================
// カメラ制御ユーティリティ — 視点プリセットとフォーカス距離の計算
// ============================================================================
import type { CameraView } from '../types/workoutAnatomy';

type Vec3 = [number, number, number];

export const DEFAULT_DISTANCE = 2.7;
export const MODEL_CENTER: Vec3 = [0, 0.05, 0];
export const DEFAULT_VIEW: { position: Vec3; target: Vec3 } = {
  position: [1.6, 0.55, 2.0],
  target: MODEL_CENTER,
};

/** 視点プリセット。モデルは正面(+Z)を向く。left/right はモデル自身の左右 */
export function presetView(view: CameraView): { position: Vec3; target: Vec3 } {
  const d = DEFAULT_DISTANCE;
  const t = MODEL_CENTER;
  switch (view) {
    case 'front':
      return { position: [0, t[1], d], target: t };
    case 'back':
      return { position: [0, t[1], -d], target: t };
    case 'right':
      return { position: [-d, t[1], 0], target: t };
    case 'left':
      return { position: [d, t[1], 0], target: t };
    case 'iso':
    default:
      return { position: DEFAULT_VIEW.position, target: t };
  }
}

/** 部位フォーカス時のカメラ位置(現在の方向を保ちつつ一定距離まで寄る) */
export function focusView(
  target: Vec3,
  currentCamPos: Vec3,
  distance = 1.2,
): { position: Vec3; target: Vec3 } {
  const dir: Vec3 = [
    currentCamPos[0] - target[0],
    currentCamPos[1] - target[1],
    currentCamPos[2] - target[2],
  ];
  let len = Math.hypot(dir[0], dir[1], dir[2]);
  if (len < 1e-4) {
    dir[0] = 0;
    dir[1] = 0.2;
    dir[2] = 1;
    len = Math.hypot(dir[0], dir[1], dir[2]);
  }
  const k = distance / len;
  return {
    position: [target[0] + dir[0] * k, target[1] + dir[1] * k, target[2] + dir[2] * k],
    target,
  };
}
