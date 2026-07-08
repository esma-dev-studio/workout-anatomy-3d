// ============================================================================
// 筋肉ラベル (drei Html) — Canvas 内で描画。
// none / major(主働筋+選択) / all(対象筋+選択)。出しすぎないのが既定。
// ============================================================================
import { Html } from '@react-three/drei';
import { useWorkoutStore } from '../store/workoutAnatomyStore';
import { EXERCISES_BY_ID } from '../data/exercises';
import { MUSCLES_BY_ID } from '../data/muscles';

export function LabelOverlay() {
  const labelMode = useWorkoutStore((s) => s.labelMode);
  const selectedExerciseId = useWorkoutStore((s) => s.selectedExerciseId);
  const selectedMuscleId = useWorkoutStore((s) => s.selectedMuscleId);
  const isolatedMuscleId = useWorkoutStore((s) => s.isolatedMuscleId);
  const muscleAnchors = useWorkoutStore((s) => s.muscleAnchors);
  const selectMuscle = useWorkoutStore((s) => s.selectMuscle);

  const ids = new Set<string>();
  const exercise = selectedExerciseId ? EXERCISES_BY_ID[selectedExerciseId] : undefined;
  if (exercise && labelMode !== 'none') {
    for (const t of exercise.targetMuscles) {
      if (t.role === 'warning') continue;
      if (labelMode === 'major' && t.role !== 'primary') continue;
      ids.add(t.muscleId);
    }
  }
  if (selectedMuscleId) ids.add(selectedMuscleId);

  // 単独表示中はその筋肉のみ
  const labelIds = [...ids].filter((id) => {
    if (isolatedMuscleId && id !== isolatedMuscleId) return false;
    return !!muscleAnchors[id];
  });

  return (
    <>
      {labelIds.map((id) => {
        const muscle = MUSCLES_BY_ID[id];
        if (!muscle) return null;
        const isSel = id === selectedMuscleId;
        return (
          <Html key={id} position={muscleAnchors[id]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'auto' }}>
            <button
              className={`label-tag${isSel ? ' is-selected' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                selectMuscle(id, true);
              }}
            >
              {muscle.nameJa}
            </button>
          </Html>
        );
      })}
    </>
  );
}
