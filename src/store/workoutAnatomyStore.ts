import { create } from "zustand";
import { categoryOrder } from "../data/muscles";
import type { BodyCategory, CameraView, DisplayMode, LabelMode, ModelStatus } from "../types/workoutAnatomy";

type WorkoutAnatomyState = {
  selectedExerciseId: string;
  selectedMuscleId: string | null;
  visibleCategories: BodyCategory[];
  displayMode: DisplayMode;
  labelMode: LabelMode;
  opacity: number;
  isolatedMuscleId: string | null;
  cameraView: CameraView;
  meshNames: string[];
  modelStatus: ModelStatus;
  modelError: string | null;
  setSelectedExerciseId: (exerciseId: string) => void;
  setSelectedMuscleId: (muscleId: string | null) => void;
  toggleCategory: (category: BodyCategory) => void;
  setDisplayMode: (displayMode: DisplayMode) => void;
  setLabelMode: (labelMode: LabelMode) => void;
  setOpacity: (opacity: number) => void;
  setIsolatedMuscleId: (muscleId: string | null) => void;
  setCameraView: (cameraView: CameraView) => void;
  setMeshNames: (meshNames: string[]) => void;
  setModelStatus: (status: ModelStatus, error?: string | null) => void;
  reset: () => void;
};

const initialState = {
  selectedExerciseId: "bench_press",
  selectedMuscleId: null,
  visibleCategories: categoryOrder,
  displayMode: "primaryAndSecondary" as DisplayMode,
  labelMode: "major" as LabelMode,
  opacity: 0.24,
  isolatedMuscleId: null,
  cameraView: "front" as CameraView,
  meshNames: [] as string[],
  modelStatus: "idle" as ModelStatus,
  modelError: null,
};

export const useWorkoutAnatomyStore = create<WorkoutAnatomyState>((set, get) => ({
  ...initialState,
  setSelectedExerciseId: (exerciseId) =>
    set({
      selectedExerciseId: exerciseId,
      selectedMuscleId: null,
      isolatedMuscleId: null,
    }),
  setSelectedMuscleId: (muscleId) => set({ selectedMuscleId: muscleId }),
  toggleCategory: (category) => {
    const current = get().visibleCategories;
    const next = current.includes(category) ? current.filter((item) => item !== category) : [...current, category];

    set({ visibleCategories: next.length > 0 ? next : categoryOrder });
  },
  setDisplayMode: (displayMode) => set({ displayMode }),
  setLabelMode: (labelMode) => set({ labelMode }),
  setOpacity: (opacity) => set({ opacity }),
  setIsolatedMuscleId: (muscleId) => set({ isolatedMuscleId: muscleId }),
  setCameraView: (cameraView) => set({ cameraView }),
  setMeshNames: (meshNames) => set({ meshNames }),
  setModelStatus: (modelStatus, modelError = null) => set({ modelStatus, modelError }),
  reset: () => set(initialState),
}));
