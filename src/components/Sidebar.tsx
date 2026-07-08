// ============================================================================
// 左サイドバー — タイトル / カテゴリ / 種目一覧 / 表示モード / ラベル / 透明度 / リセット
// ============================================================================
import type { ReactNode } from 'react';
import { CATEGORIES } from '../data/muscleMap';
import { useWorkoutStore } from '../store/workoutAnatomyStore';
import { ExerciseList } from './ExerciseList';
import { DisplayModeToggle } from './DisplayModeToggle';
import type { LabelMode } from '../types/workoutAnatomy';

const LABEL_OPTIONS: { id: LabelMode; label: string }[] = [
  { id: 'none', label: 'なし' },
  { id: 'major', label: '主要筋肉のみ' },
  { id: 'all', label: '全表示' },
];

export function Sidebar() {
  const visibleCategories = useWorkoutStore((s) => s.visibleCategories);
  const toggleCategory = useWorkoutStore((s) => s.toggleCategory);
  const setAllCategories = useWorkoutStore((s) => s.setAllCategories);
  const labelMode = useWorkoutStore((s) => s.labelMode);
  const setLabelMode = useWorkoutStore((s) => s.setLabelMode);
  const opacity = useWorkoutStore((s) => s.opacity);
  const setOpacity = useWorkoutStore((s) => s.setOpacity);
  const resetAll = useWorkoutStore((s) => s.resetAll);

  const allOn = CATEGORIES.every((c) => visibleCategories[c.id]);

  return (
    <aside className="sidebar">
      <header className="sidebar__header">
        <h1 className="sidebar__title">Workout Anatomy 3D</h1>
        <p className="sidebar__subtitle">筋トレ種目で使う筋肉を3Dで学ぶ</p>
      </header>

      <div className="sidebar__scroll">
        <Section title="種目カテゴリ">
          <div className="chip-row">
            <button
              className={`chip${allOn ? ' is-active' : ''}`}
              onClick={() => setAllCategories(true)}
            >
              全て
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                className={`chip${visibleCategories[c.id] ? ' is-active' : ''}`}
                onClick={() => toggleCategory(c.id)}
              >
                {c.nameJa}
              </button>
            ))}
          </div>
        </Section>

        <Section title="種目一覧">
          <ExerciseList />
        </Section>

        <Section title="表示モード">
          <DisplayModeToggle />
        </Section>

        <Section title="ラベル表示">
          <div className="segmented">
            {LABEL_OPTIONS.map((o) => (
              <button
                key={o.id}
                className={`segmented__btn${labelMode === o.id ? ' is-active' : ''}`}
                onClick={() => setLabelMode(o.id)}
              >
                {o.label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="筋肉の透明度（非対象）">
          <div className="slider-row">
            <input
              className="slider"
              type="range"
              min={0.05}
              max={0.6}
              step={0.01}
              value={opacity}
              onChange={(e) => setOpacity(parseFloat(e.target.value))}
            />
            <span className="slider-val">{Math.round(opacity * 100)}%</span>
          </div>
        </Section>
      </div>

      <footer className="sidebar__footer">
        <button className="btn btn--ghost btn--block" onClick={resetAll}>
          リセット
        </button>
        <p className="sidebar__note">
          筋肉モデル: BodyParts3D（© DBCLS）/ Open3DModel（LUMC）由来・CC&nbsp;BY-SA。
        </p>
      </footer>
    </aside>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="section">
      <h2 className="section__title">{title}</h2>
      <div className="section__body">{children}</div>
    </section>
  );
}
