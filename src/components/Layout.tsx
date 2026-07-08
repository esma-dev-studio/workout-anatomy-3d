// ============================================================================
// 全体レイアウト — 左サイドバー / 中央3D / 右情報パネル
// ============================================================================
import { Sidebar } from './Sidebar';
import { AnatomyScene } from '../scenes/AnatomyScene';
import { ViewControls } from './ViewControls';
import { ExerciseDetailPanel } from './ExerciseDetailPanel';
import { MuscleDetailPanel } from './MuscleDetailPanel';
import { useWorkoutStore } from '../store/workoutAnatomyStore';

export function Layout() {
  const selectedMuscleId = useWorkoutStore((s) => s.selectedMuscleId);

  return (
    <div className="app">
      <Sidebar />
      <main className="viewport">
        <AnatomyScene />
        <ViewControls />
        <div className="app__badge">教育・フィットネス学習用（診断・医療用途ではありません）</div>
      </main>
      <aside className="rightpanel">
        {selectedMuscleId ? <MuscleDetailPanel /> : <ExerciseDetailPanel />}
      </aside>
    </div>
  );
}
