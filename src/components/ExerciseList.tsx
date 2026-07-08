// ============================================================================
// 種目一覧 — カテゴリで絞り込み、カテゴリごとに表示。クリックで選択。
// ============================================================================
import { EXERCISES } from '../data/exercises';
import { CATEGORIES, CATEGORY_LABEL } from '../data/muscleMap';
import { useWorkoutStore } from '../store/workoutAnatomyStore';

export function ExerciseList() {
  const visibleCategories = useWorkoutStore((s) => s.visibleCategories);
  const selectedExerciseId = useWorkoutStore((s) => s.selectedExerciseId);
  const selectExercise = useWorkoutStore((s) => s.selectExercise);

  const groups = CATEGORIES.map((c) => ({
    cat: c,
    items: EXERCISES.filter((e) => e.category === c.id && visibleCategories[c.id]),
  })).filter((g) => g.items.length > 0);

  if (groups.length === 0) {
    return <p className="empty">表示するカテゴリを選んでください。</p>;
  }

  return (
    <div className="exercise-list">
      {groups.map((g) => (
        <div key={g.cat.id} className="exercise-group">
          <div className="exercise-group__title">{CATEGORY_LABEL[g.cat.id]}</div>
          <ul>
            {g.items.map((e) => (
              <li key={e.id}>
                <button
                  className={`exercise-row${selectedExerciseId === e.id ? ' is-selected' : ''}`}
                  onClick={() => selectExercise(e.id)}
                >
                  <span className="exercise-row__name">{e.nameJa}</span>
                  <span className="exercise-row__en">{e.nameEn}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
