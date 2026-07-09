import { Camera, Crosshair, RotateCcw } from "lucide-react";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";
import type { CameraView } from "../types/workoutAnatomy";

const viewOptions: Array<{ value: CameraView; label: string }> = [
  { value: "front", label: "正面" },
  { value: "back", label: "背面" },
  { value: "left", label: "左側面" },
  { value: "right", label: "右側面" },
  { value: "oblique", label: "斜め" },
];

export function ViewControls() {
  const cameraView = useWorkoutAnatomyStore((state) => state.cameraView);
  const selectedMuscleId = useWorkoutAnatomyStore((state) => state.selectedMuscleId);
  const isolatedMuscleId = useWorkoutAnatomyStore((state) => state.isolatedMuscleId);
  const setCameraView = useWorkoutAnatomyStore((state) => state.setCameraView);
  const setIsolatedMuscleId = useWorkoutAnatomyStore((state) => state.setIsolatedMuscleId);

  return (
    <div className="view-controls" aria-label="視点切替">
      <div className="view-controls__group">
        <Camera aria-hidden="true" />
        <div className="segmented">
          {viewOptions.map((option) => (
            <button className={cameraView === option.value ? "is-active" : ""} type="button" key={option.value} onClick={() => setCameraView(option.value)}>
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <button className="tool-button" type="button" title="選択筋肉へフォーカス" aria-label="選択筋肉へフォーカス" disabled={!selectedMuscleId} onClick={() => setIsolatedMuscleId(selectedMuscleId)}>
        <Crosshair aria-hidden="true" />
      </button>
      <button className="tool-button" type="button" title="フォーカス解除" aria-label="フォーカス解除" disabled={!isolatedMuscleId} onClick={() => setIsolatedMuscleId(null)}>
        <RotateCcw aria-hidden="true" />
      </button>
    </div>
  );
}
