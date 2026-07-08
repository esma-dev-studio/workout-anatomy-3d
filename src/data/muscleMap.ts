// ============================================================================
// カテゴリ定義・モデルパス・種目↔筋肉の解決ヘルパー
// ============================================================================
import type { Exercise, MuscleCategory, Muscle, MuscleRole } from '../types/workoutAnatomy';
import { MUSCLES_BY_ID } from './muscles';

export interface CategoryMeta {
  id: MuscleCategory;
  nameJa: string;
}

/** 筋肉・種目のカテゴリ(サイドバーのフィルタ兼用) */
export const CATEGORIES: CategoryMeta[] = [
  { id: 'chest', nameJa: '胸' },
  { id: 'back', nameJa: '背中' },
  { id: 'shoulder', nameJa: '肩' },
  { id: 'arm', nameJa: '腕' },
  { id: 'leg', nameJa: '脚' },
  { id: 'core', nameJa: '体幹' },
];

export const CATEGORY_LABEL: Record<MuscleCategory, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.nameJa]),
) as Record<MuscleCategory, string>;

/** モデルファイル(Vite base を考慮) */
export const MUSCLES_URL = `${import.meta.env.BASE_URL}models/anatomy/muscles.glb`;
export const DRACO_PATH = `${import.meta.env.BASE_URL}draco/`;

export interface ResolvedTarget {
  muscle: Muscle;
  role: MuscleRole;
  intensity: number;
}

/** 種目の targetMuscles を筋肉マスタで解決する(役割順にソート) */
export function resolveExerciseMuscles(exercise: Exercise): ResolvedTarget[] {
  const order: Record<MuscleRole, number> = { primary: 0, secondary: 1, stabilizer: 2, warning: 3 };
  return exercise.targetMuscles
    .map((t) => {
      const muscle = MUSCLES_BY_ID[t.muscleId];
      return muscle ? { muscle, role: t.role, intensity: t.intensity } : null;
    })
    .filter((x): x is ResolvedTarget => x !== null)
    .sort((a, b) => order[a.role] - order[b.role] || b.intensity - a.intensity);
}
