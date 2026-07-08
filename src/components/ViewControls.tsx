// ============================================================================
// 視点コントロール — 上部に視点プリセット + リセット(ビューポート上のオーバーレイ)
// ============================================================================
import { useWorkoutStore } from '../store/workoutAnatomyStore';
import type { CameraView } from '../types/workoutAnatomy';

const PRESETS: { id: CameraView; label: string }[] = [
  { id: 'front', label: '正面' },
  { id: 'back', label: '背面' },
  { id: 'right', label: '右側面' },
  { id: 'left', label: '左側面' },
  { id: 'iso', label: '斜め' },
];

export function ViewControls() {
  const cameraView = useWorkoutStore((s) => s.cameraView);
  const setView = useWorkoutStore((s) => s.setView);
  const resetView = useWorkoutStore((s) => s.resetView);

  return (
    <div className="viewbar">
      <div className="viewbar__group">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            className={`viewbtn${cameraView === p.id ? ' is-active' : ''}`}
            onClick={() => setView(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <button className="viewbtn viewbtn--accent" onClick={resetView}>
        ⟲ リセット
      </button>
    </div>
  );
}
