import { ArrowLeft, Focus, MapPinned } from "lucide-react";
import { exercises } from "../data/exercises";
import { categoryLabels } from "../data/muscles";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";
import type { Muscle } from "../types/workoutAnatomy";

type MuscleDetailPanelProps = {
  muscle: Muscle;
};

export function MuscleDetailPanel({ muscle }: MuscleDetailPanelProps) {
  const setSelectedMuscleId = useWorkoutAnatomyStore((state) => state.setSelectedMuscleId);
  const setSelectedExerciseId = useWorkoutAnatomyStore((state) => state.setSelectedExerciseId);
  const setIsolatedMuscleId = useWorkoutAnatomyStore((state) => state.setIsolatedMuscleId);
  const relatedExercises = exercises.filter((exercise) => exercise.targetMuscles.some((target) => target.muscleId === muscle.id));

  return (
    <div className="detail-content">
      <button className="back-button" type="button" onClick={() => setSelectedMuscleId(null)}>
        <ArrowLeft aria-hidden="true" />
        種目情報に戻る
      </button>

      <div className="detail-heading detail-heading--muscle">
        <MapPinned aria-hidden="true" />
        <div>
          <span>{categoryLabels[muscle.category]} / {muscle.side}</span>
          <h2>{muscle.nameJa}</h2>
          <p>{muscle.nameEn}</p>
        </div>
      </div>

      <button className="focus-button" type="button" onClick={() => setIsolatedMuscleId(muscle.id)}>
        <Focus aria-hidden="true" />
        この部位へフォーカス
      </button>

      <section className="detail-section">
        <h3>位置</h3>
        <p>{muscle.description}</p>
      </section>

      <section className="detail-section">
        <h3>主な役割</h3>
        <p>{muscle.function}</p>
      </section>

      <section className="detail-section">
        <h3>関連する種目</h3>
        <div className="related-list">
          {relatedExercises.map((exercise) => (
            <button type="button" key={exercise.id} onClick={() => setSelectedExerciseId(exercise.id)}>
              <strong>{exercise.nameJa}</strong>
              <small>{exercise.nameEn}</small>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}