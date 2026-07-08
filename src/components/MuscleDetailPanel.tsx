// ============================================================================
// 右パネル(筋肉) — 筋肉名・英名・位置・役割・説明・関連する種目
// ============================================================================
import { MUSCLES_BY_ID } from '../data/muscles';
import { EXERCISES_BY_ID } from '../data/exercises';
import { CATEGORY_LABEL } from '../data/muscleMap';
import { useWorkoutStore } from '../store/workoutAnatomyStore';

export function MuscleDetailPanel() {
  const selectedMuscleId = useWorkoutStore((s) => s.selectedMuscleId);
  const selectMuscle = useWorkoutStore((s) => s.selectMuscle);
  const selectExercise = useWorkoutStore((s) => s.selectExercise);
  const focusMuscle = useWorkoutStore((s) => s.focusMuscle);
  const isolatedMuscleId = useWorkoutStore((s) => s.isolatedMuscleId);
  const setIsolatedMuscle = useWorkoutStore((s) => s.setIsolatedMuscle);

  if (!selectedMuscleId) return null;
  const muscle = MUSCLES_BY_ID[selectedMuscleId];
  if (!muscle) return null;
  const isIsolated = isolatedMuscleId === muscle.id;

  return (
    <div className="panel">
      <div className="panel__head">
        <div>
          <div className="panel__title">{muscle.nameJa}</div>
          <div className="panel__subtitle">{muscle.nameEn}</div>
        </div>
        <button className="panel__close" onClick={() => selectMuscle(null)} aria-label="閉じる">
          ×
        </button>
      </div>

      <div className="panel__badges">
        <span className="badge badge--cat">{CATEGORY_LABEL[muscle.category]}</span>
        <span className="badge badge--outline">{muscle.position}</span>
        {!muscle.modelAvailable && <span className="badge badge--na">3Dモデル未対応</span>}
      </div>

      <dl className="panel__dl">
        <dt>主な役割</dt>
        <dd>{muscle.function}</dd>
        <dt>説明</dt>
        <dd>{muscle.description}</dd>
      </dl>

      <div className="related">
        <div className="related__label">関連する種目</div>
        <div className="muscle-chips">
          {muscle.relatedExercises
            .map((id) => EXERCISES_BY_ID[id])
            .filter(Boolean)
            .map((ex) => (
              <button key={ex.id} className="muscle-chip" onClick={() => selectExercise(ex.id)}>
                {ex.nameJa}
              </button>
            ))}
        </div>
      </div>

      {muscle.modelAvailable && (
        <div className="panel__actions">
          <button className="btn btn--primary" onClick={() => focusMuscle(muscle.id)}>
            この筋肉にフォーカス
          </button>
          <button
            className={`btn${isIsolated ? ' is-active' : ''}`}
            onClick={() => setIsolatedMuscle(isIsolated ? null : muscle.id)}
          >
            単独表示
          </button>
        </div>
      )}
    </div>
  );
}
