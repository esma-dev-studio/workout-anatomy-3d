import { exercises } from "../data/exercises";
import { categoryLabels } from "../data/muscles";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";

export function ExerciseList() {
  const selectedExerciseId = useWorkoutAnatomyStore((state) => state.selectedExerciseId);
  const visibleCategories = useWorkoutAnatomyStore((state) => state.visibleCategories);
  const setSelectedExerciseId = useWorkoutAnatomyStore((state) => state.setSelectedExerciseId);

  const filteredExercises = exercises.filter((exercise) => visibleCategories.includes(exercise.category));

  return (
    <div className="exercise-list">
      {filteredExercises.map((exercise) => (
        <button
          className={`exercise-row ${selectedExerciseId === exercise.id ? "is-active" : ""}`}
          type="button"
          key={exercise.id}
          onClick={() => setSelectedExerciseId(exercise.id)}
        >
          <span className={`category-dot category-dot--${exercise.category}`} />
          <span className="exercise-row__text">
            <span className="exercise-row__title">
              <strong>{exercise.nameJa}</strong>
              {exercise.homeFriendly ? <em>自宅</em> : null}
            </span>
            <small>
              {exercise.nameEn} / {categoryLabels[exercise.category]}
            </small>
          </span>
        </button>
      ))}
    </div>
  );
}
