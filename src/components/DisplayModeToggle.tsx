import { AlertTriangle, Layers2, Target } from "lucide-react";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";
import type { DisplayMode } from "../types/workoutAnatomy";

const displayModeOptions: Array<{ value: DisplayMode; label: string; icon: typeof Target }> = [
  { value: "primaryOnly", label: "主働筋のみ", icon: Target },
  { value: "primaryAndSecondary", label: "主働筋＋補助筋", icon: Layers2 },
  { value: "includeWarnings", label: "注意部位も表示", icon: AlertTriangle },
];

export function DisplayModeToggle() {
  const displayMode = useWorkoutAnatomyStore((state) => state.displayMode);
  const setDisplayMode = useWorkoutAnatomyStore((state) => state.setDisplayMode);

  return (
    <div className="mode-stack">
      {displayModeOptions.map((option) => {
        const Icon = option.icon;

        return (
          <button className={`mode-button ${displayMode === option.value ? "is-active" : ""}`} type="button" key={option.value} onClick={() => setDisplayMode(option.value)}>
            <Icon aria-hidden="true" />
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
