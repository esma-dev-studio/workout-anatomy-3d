// ============================================================================
// Workout Anatomy 3D — 状態管理 (Zustand)
// 3D描画とUIはこの store のみを介して連携する。
// ============================================================================
import { create } from 'zustand';
import type {
  CameraCommand,
  CameraView,
  DisplayMode,
  LabelMode,
  MuscleCategory,
} from '../types/workoutAnatomy';
import { MUSCLES_BY_ID } from '../data/muscles';
import { CATEGORIES } from '../data/muscleMap';

type CatVisibility = Record<MuscleCategory, boolean>;

const allCategoriesVisible: CatVisibility = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, true]),
) as CatVisibility;

export interface WorkoutAnatomyState {
  // --- 選択 ---
  selectedExerciseId: string | null;
  selectedMuscleId: string | null;
  // --- フィルタ・表示 ---
  visibleCategories: CatVisibility;
  displayMode: DisplayMode;
  labelMode: LabelMode;
  /** 非対象筋の不透明度 0.05〜0.6 */
  opacity: number;
  isolatedMuscleId: string | null;
  cameraView: CameraView;
  // --- カメラ命令(nonce付き) ---
  cameraCommand: { cmd: CameraCommand; nonce: number } | null;
  // --- モデル状態 ---
  modelReady: boolean;
  muscleAnchors: Record<string, [number, number, number]>;

  // --- アクション ---
  selectExercise: (id: string) => void;
  selectMuscle: (id: string | null, focus?: boolean) => void;
  toggleCategory: (cat: MuscleCategory) => void;
  setAllCategories: (v: boolean) => void;
  setDisplayMode: (m: DisplayMode) => void;
  setLabelMode: (m: LabelMode) => void;
  setOpacity: (v: number) => void;
  setIsolatedMuscle: (id: string | null) => void;
  setView: (view: CameraView) => void;
  focusMuscle: (id: string) => void;
  resetView: () => void;
  resetAll: () => void;
  setMuscleAnchors: (anchors: Record<string, [number, number, number]>) => void;
  setModelReady: (ready: boolean) => void;
}

let cameraNonce = 0;
function nextCamera(cmd: CameraCommand) {
  cameraNonce += 1;
  return { cmd, nonce: cameraNonce };
}

export const useWorkoutStore = create<WorkoutAnatomyState>((set, get) => ({
  selectedExerciseId: 'bench_press',
  selectedMuscleId: null,
  visibleCategories: allCategoriesVisible,
  displayMode: 'primaryAndSecondary',
  labelMode: 'major',
  opacity: 0.22,
  isolatedMuscleId: null,
  cameraView: 'iso',
  cameraCommand: null,
  modelReady: false,
  muscleAnchors: {},

  selectExercise: (id) => set({ selectedExerciseId: id, selectedMuscleId: null, isolatedMuscleId: null }),

  selectMuscle: (id, focus = false) => {
    set({ selectedMuscleId: id });
    if (id && focus) get().focusMuscle(id);
  },

  toggleCategory: (cat) =>
    set((s) => ({ visibleCategories: { ...s.visibleCategories, [cat]: !s.visibleCategories[cat] } })),

  setAllCategories: (v) =>
    set(() => ({
      visibleCategories: Object.fromEntries(CATEGORIES.map((c) => [c.id, v])) as CatVisibility,
    })),

  setDisplayMode: (m) => set({ displayMode: m }),
  setLabelMode: (m) => set({ labelMode: m }),
  setOpacity: (v) => set({ opacity: Math.min(0.6, Math.max(0.05, v)) }),
  setIsolatedMuscle: (id) => set({ isolatedMuscleId: id }),

  setView: (view) => set({ cameraView: view, cameraCommand: nextCamera({ type: 'preset', view }) }),

  focusMuscle: (id) => {
    if (!MUSCLES_BY_ID[id]) return;
    const anchor = get().muscleAnchors[id];
    if (!anchor) return;
    set({ cameraCommand: nextCamera({ type: 'focus', target: anchor }) });
  },

  resetView: () => set({ cameraView: 'iso', cameraCommand: nextCamera({ type: 'reset' }) }),

  resetAll: () =>
    set({
      selectedMuscleId: null,
      isolatedMuscleId: null,
      visibleCategories: allCategoriesVisible,
      displayMode: 'primaryAndSecondary',
      labelMode: 'major',
      opacity: 0.22,
      cameraView: 'iso',
      cameraCommand: nextCamera({ type: 'reset' }),
    }),

  setMuscleAnchors: (anchors) => set({ muscleAnchors: anchors }),
  setModelReady: (ready) => set({ modelReady: ready }),
}));

// ---------------------------------------------------------------------------
// 派生セレクタ
// ---------------------------------------------------------------------------

/** 現在の種目における各筋肉IDの役割マップ(highlight判定に使用) */
export function currentRoleMap(
  exercise: import('../types/workoutAnatomy').Exercise | undefined,
): Record<string, { role: import('../types/workoutAnatomy').MuscleRole; intensity: number }> {
  const map: Record<string, { role: import('../types/workoutAnatomy').MuscleRole; intensity: number }> = {};
  if (!exercise) return map;
  for (const t of exercise.targetMuscles) map[t.muscleId] = { role: t.role, intensity: t.intensity };
  return map;
}
