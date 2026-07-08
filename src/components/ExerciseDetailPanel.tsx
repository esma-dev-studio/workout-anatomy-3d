// ============================================================================
// 右パネル(種目) — 種目名・カテゴリ・筋肉(役割別)・動作概要・フォーム・ミス・初心者
// ============================================================================
import { EXERCISES_BY_ID } from '../data/exercises';
import { CATEGORY_LABEL, resolveExerciseMuscles } from '../data/muscleMap';
import { useWorkoutStore } from '../store/workoutAnatomyStore';
import type { MuscleRole } from '../types/workoutAnatomy';

const ROLE_LABEL: Record<MuscleRole, string> = {
  primary: '主働筋',
  secondary: '補助筋',
  stabilizer: '安定筋',
  warning: '注意部位',
};

export function ExerciseDetailPanel() {
  const selectedExerciseId = useWorkoutStore((s) => s.selectedExerciseId);
  const selectMuscle = useWorkoutStore((s) => s.selectMuscle);
  const isolatedMuscleId = useWorkoutStore((s) => s.isolatedMuscleId);
  const setIsolatedMuscle = useWorkoutStore((s) => s.setIsolatedMuscle);

  if (!selectedExerciseId) {
    return (
      <div className="panel panel--empty">
        <p className="panel__hint">左の一覧から種目を選ぶと、使う筋肉と解説が表示されます。</p>
      </div>
    );
  }
  const exercise = EXERCISES_BY_ID[selectedExerciseId];
  const resolved = resolveExerciseMuscles(exercise);
  const roles: MuscleRole[] = ['primary', 'secondary', 'stabilizer', 'warning'];

  return (
    <div className="panel">
      <div className="panel__head">
        <div className="panel__title">{exercise.nameJa}</div>
        <div className="panel__subtitle">{exercise.nameEn}</div>
      </div>
      <div className="panel__badges">
        <span className="badge badge--cat">{CATEGORY_LABEL[exercise.category]}</span>
        <span className="badge badge--outline">{exercise.movementPattern}</span>
      </div>

      <p className="panel__desc">{exercise.description}</p>

      <div className="muscle-groups">
        {roles.map((role) => {
          const items = resolved.filter((r) => r.role === role);
          if (items.length === 0) return null;
          return (
            <div key={role} className={`muscle-group muscle-group--${role}`}>
              <div className="muscle-group__label">
                <span className={`role-dot role-dot--${role}`} />
                {ROLE_LABEL[role]}
              </div>
              <div className="muscle-chips">
                {items.map(({ muscle }) => (
                  <button
                    key={muscle.id}
                    className={`muscle-chip muscle-chip--${role}`}
                    onClick={() => selectMuscle(muscle.id, muscle.modelAvailable)}
                    title={muscle.modelAvailable ? 'クリックで詳細・フォーカス' : '3Dモデル未対応'}
                  >
                    {muscle.nameJa}
                    {!muscle.modelAvailable && <span className="muscle-chip__na">模型未対応</span>}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <TipsBlock title="動作のポイント" items={exercise.formTips} />
      <TipsBlock title="よくあるミス" items={exercise.commonMistakes} tone="warn" />
      <TipsBlock title="初心者向けポイント" items={exercise.beginnerTips} tone="ok" />

      {isolatedMuscleId && (
        <button className="btn btn--block" onClick={() => setIsolatedMuscle(null)}>
          単独表示を解除
        </button>
      )}
    </div>
  );
}

function TipsBlock({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone?: 'warn' | 'ok';
}) {
  return (
    <div className={`tips${tone ? ' tips--' + tone : ''}`}>
      <div className="tips__title">{title}</div>
      <ul>
        {items.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    </div>
  );
}
