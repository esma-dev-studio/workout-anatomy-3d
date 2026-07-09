import { Dumbbell, Home, ListFilter, RotateCcw, SlidersHorizontal, Tags } from "lucide-react";
import { categoryLabels, categoryOrder } from "../data/muscles";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";
import type { BodyCategory, LabelMode } from "../types/workoutAnatomy";
import { DisplayModeToggle } from "./DisplayModeToggle";
import { ExerciseList } from "./ExerciseList";
import { HomeWorkoutPanel } from "./HomeWorkoutPanel";

const labelModeOptions: Array<{ value: LabelMode; label: string }> = [
  { value: "none", label: "なし" },
  { value: "major", label: "主要筋肉のみ" },
  { value: "all", label: "全表示" },
];

export function Sidebar() {
  const visibleCategories = useWorkoutAnatomyStore((state) => state.visibleCategories);
  const labelMode = useWorkoutAnatomyStore((state) => state.labelMode);
  const opacity = useWorkoutAnatomyStore((state) => state.opacity);
  const meshNames = useWorkoutAnatomyStore((state) => state.meshNames);
  const toggleCategory = useWorkoutAnatomyStore((state) => state.toggleCategory);
  const setLabelMode = useWorkoutAnatomyStore((state) => state.setLabelMode);
  const setOpacity = useWorkoutAnatomyStore((state) => state.setOpacity);
  const reset = useWorkoutAnatomyStore((state) => state.reset);

  return (
    <aside className="sidebar">
      <div className="brand">
        <Dumbbell aria-hidden="true" />
        <div>
          <span>Workout Anatomy</span>
          <strong>3D</strong>
        </div>
      </div>

      <section className="panel-section">
        <div className="section-title">
          <ListFilter aria-hidden="true" />
          <h2>種目カテゴリ</h2>
        </div>
        <div className="category-grid">
          {categoryOrder.map((category: BodyCategory) => (
            <button
              className={`category-chip ${visibleCategories.includes(category) ? "is-active" : ""}`}
              type="button"
              key={category}
              onClick={() => toggleCategory(category)}
            >
              {categoryLabels[category]}
            </button>
          ))}
        </div>
      </section>

      <section className="panel-section">
        <div className="section-title">
          <Home aria-hidden="true" />
          <h2>自宅メニュー</h2>
        </div>
        <HomeWorkoutPanel />
      </section>

      <section className="panel-section panel-section--fill">
        <div className="section-title">
          <Dumbbell aria-hidden="true" />
          <h2>種目一覧</h2>
        </div>
        <ExerciseList />
      </section>

      <section className="panel-section">
        <div className="section-title">
          <SlidersHorizontal aria-hidden="true" />
          <h2>表示モード</h2>
        </div>
        <DisplayModeToggle />
      </section>

      <section className="panel-section">
        <div className="section-title">
          <Tags aria-hidden="true" />
          <h2>ラベル</h2>
        </div>
        <div className="segmented segmented--compact">
          {labelModeOptions.map((option) => (
            <button className={labelMode === option.value ? "is-active" : ""} type="button" key={option.value} onClick={() => setLabelMode(option.value)}>
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="panel-section">
        <label className="range-label" htmlFor="opacity-control">
          <span>非対象筋肉の透明度</span>
          <strong>{Math.round(opacity * 100)}%</strong>
        </label>
        <input id="opacity-control" type="range" min="0.08" max="0.55" step="0.01" value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} />
      </section>

      <section className="panel-section mesh-debug">
        <details>
          <summary>GLBメッシュデバッグ</summary>
          <p>{meshNames.length > 0 ? `${meshNames.length}件のメッシュを検出` : "未読み込み"}</p>
          <ul>
            {meshNames.slice(0, 16).map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </details>
      </section>

      <button className="reset-button" type="button" onClick={reset}>
        <RotateCcw aria-hidden="true" />
        リセット
      </button>
    </aside>
  );
}
