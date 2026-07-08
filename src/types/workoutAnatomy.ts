// ============================================================================
// Workout Anatomy 3D — 型定義
// 3Dモデル・筋肉マスタ・種目マスタ・UI状態を共通で参照する型を集約する。
// ============================================================================

/** 筋肉カテゴリ */
export type MuscleCategory = 'chest' | 'back' | 'shoulder' | 'arm' | 'core' | 'leg';

/** 種目の動作パターン */
export type MovementPattern = 'push' | 'pull' | 'squat' | 'hinge' | 'carry' | 'core';

/** 種目内での筋肉の役割 */
export type MuscleRole = 'primary' | 'secondary' | 'stabilizer' | 'warning';

/** 筋肉マスタ */
export interface Muscle {
  id: string;
  nameJa: string;
  nameEn: string;
  category: MuscleCategory;
  side: 'left' | 'right' | 'center' | 'both';
  /** GLB内のメッシュ名(部分一致キーワード)。空配列は「現行モデル未対応」 */
  meshNames: string[];
  /** 現行の3Dモデルに実メッシュが存在するか(未対応筋を明示するため) */
  modelAvailable: boolean;
  /** 部位/位置の説明 */
  position: string;
  description: string;
  function: string;
  relatedExercises: string[];
  /** 注意部位(関節など。筋肉ではない)フラグ */
  isWarningTarget?: boolean;
}

/** 種目における筋肉の割り当て */
export interface ExerciseMuscleMap {
  muscleId: string;
  role: MuscleRole;
  /** 関与の強さ 1〜5 */
  intensity: number;
}

/** 種目マスタ */
export interface Exercise {
  id: string;
  nameJa: string;
  nameEn: string;
  category: MuscleCategory;
  movementPattern: MovementPattern;
  targetMuscles: ExerciseMuscleMap[];
  description: string;
  formTips: string[];
  commonMistakes: string[];
  beginnerTips: string[];
}

/** 表示モード */
export type DisplayMode = 'primaryOnly' | 'primaryAndSecondary' | 'includeWarnings';

/** ラベル表示モード */
export type LabelMode = 'none' | 'major' | 'all';

/** 視点プリセット */
export type CameraView = 'front' | 'back' | 'left' | 'right' | 'iso';

/** カメラ操作コマンド */
export type CameraCommand =
  | { type: 'preset'; view: CameraView }
  | { type: 'focus'; target: [number, number, number] }
  | { type: 'reset' };
