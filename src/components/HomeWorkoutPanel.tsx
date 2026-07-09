import { Home, Timer } from "lucide-react";
import { exercisesById } from "../data/muscleMap";
import { homeWorkouts } from "../data/homeWorkouts";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";

const levelLabels = {
  beginner: "初級",
  intermediate: "中級",
  advanced: "上級",
};

export function HomeWorkoutPanel() {
  const selectedExerciseId = useWorkoutAnatomyStore((state) => state.selectedExerciseId);
  const setSelectedExerciseId = useWorkoutAnatomyStore((state) => state.setSelectedExerciseId);

  return (
    <div className="home-workouts">
      {homeWorkouts.map((workout) => (
        <article className="home-workout" key={workout.id}>
          <header>
            <div>
              <strong>{workout.nameJa}</strong>
              <span>{workout.focus}</span>
            </div>
            <small>
              <Timer aria-hidden="true" />
              {workout.durationMinutes}分
            </small>
          </header>
          <p>{workout.description}</p>
          <div className="home-workout__meta">
            <span>{levelLabels[workout.level]}</span>
            <span>{workout.rounds}</span>
          </div>
          <div className="home-workout__items">
            {workout.items.map((item) => {
              const exercise = exercisesById.get(item.exerciseId);
              if (!exercise) {
                return null;
              }

              return (
                <button
                  className={selectedExerciseId === exercise.id ? "is-active" : ""}
                  type="button"
                  key={`${workout.id}-${item.exerciseId}`}
                  onClick={() => setSelectedExerciseId(exercise.id)}
                >
                  <Home aria-hidden="true" />
                  <span>{exercise.nameJa}</span>
                  <small>{item.prescription}</small>
                </button>
              );
            })}
          </div>
        </article>
      ))}
    </div>
  );
}