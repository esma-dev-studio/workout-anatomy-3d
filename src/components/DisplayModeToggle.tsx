// ============================================================================
// 表示モード切替 — 主働筋のみ / 主働筋＋補助筋 / 注意部位も表示
// ============================================================================
import { useWorkoutStore } from '../store/workoutAnatomyStore';
import type { DisplayMode } from '../types/workoutAnatomy';

const OPTIONS: { id: DisplayMode; label: string }[] = [
  { id: 'primaryOnly', label: '主働筋のみ' },
  { id: 'primaryAndSecondary', label: '＋補助筋' },
  { id: 'includeWarnings', label: '注意部位も' },
];

export function DisplayModeToggle() {
  const displayMode = useWorkoutStore((s) => s.displayMode);
  const setDisplayMode = useWorkoutStore((s) => s.setDisplayMode);

  return (
    <div className="segmented">
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          className={`segmented__btn${displayMode === o.id ? ' is-active' : ''}`}
          onClick={() => setDisplayMode(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
