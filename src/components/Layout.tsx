import { getExerciseById, getMuscleById } from "../data/muscleMap";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";
import { AnatomyScene } from "../scenes/AnatomyScene";
import { ExerciseDetailPanel } from "./ExerciseDetailPanel";
import { MuscleDetailPanel } from "./MuscleDetailPanel";
import { Sidebar } from "./Sidebar";
import { ViewControls } from "./ViewControls";

export function Layout() {
  const selectedExerciseId = useWorkoutAnatomyStore((state) => state.selectedExerciseId);
  const selectedMuscleId = useWorkoutAnatomyStore((state) => state.selectedMuscleId);
  const selectedExercise = getExerciseById(selectedExerciseId);
  const selectedMuscle = getMuscleById(selectedMuscleId);

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="workbench" aria-label="3D人体モデル">
        <div className="workbench__topbar">
          <div>
            <span className="eyebrow">Selected exercise</span>
            <h1>{selectedExercise.nameJa}</h1>
          </div>
          <ViewControls />
        </div>
        <AnatomyScene />
      </main>
      <aside className="detail-panel">{selectedMuscle ? <MuscleDetailPanel muscle={selectedMuscle} /> : <ExerciseDetailPanel exercise={selectedExercise} />}</aside>
    </div>
  );
}
