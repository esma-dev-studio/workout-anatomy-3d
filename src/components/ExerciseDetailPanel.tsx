import { Dumbbell, Home, Info, TriangleAlert } from "lucide-react";
import { categoryLabels } from "../data/muscles";
import { groupTargetsByRole } from "../data/muscleMap";
import { roleLabels } from "../utils/highlightStyle";
import type { Exercise, HomeEquipment, MuscleRole } from "../types/workoutAnatomy";

type ExerciseDetailPanelProps = {
  exercise: Exercise;
};

const roleOrder: MuscleRole[] = ["primary", "secondary", "stabilizer", "warning"];

const difficultyLabels = {
  beginner: "初級",
  intermediate: "中級",
  advanced: "上級",
};

const equipmentLabels: Record<HomeEquipment, string> = {
  bodyweight: "自重",
  dumbbell: "ダンベル",
  band: "チューブ",
  chair: "椅子",
  towel: "タオル",
  mat: "マット",
  ab_wheel: "腹筋ローラー",
};

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="detail-section">
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export function ExerciseDetailPanel({ exercise }: ExerciseDetailPanelProps) {
  const groupedTargets = groupTargetsByRole(exercise);

  return (
    <div className="detail-content">
      <div className="detail-heading">
        <Dumbbell aria-hidden="true" />
        <div>
          <span>{categoryLabels[exercise.category]} / {exercise.movementPattern}</span>
          <h2>{exercise.nameJa}</h2>
          <p>{exercise.nameEn}</p>
        </div>
      </div>

      {exercise.homeFriendly ? (
        <section className="home-summary">
          <Home aria-hidden="true" />
          <div>
            <strong>自宅メニュー対応</strong>
            <span>
              {(exercise.equipment ?? []).map((equipment) => equipmentLabels[equipment]).join(" / ")}
              {exercise.difficulty ? ` ・ ${difficultyLabels[exercise.difficulty]}` : ""}
            </span>
          </div>
        </section>
      ) : null}

      <section className="detail-section">
        <h3>筋肉マップ</h3>
        {roleOrder.map((role) => {
          const muscles = groupedTargets[role];
          if (muscles.length === 0) {
            return null;
          }

          return (
            <div className="role-row" key={role}>
              <span className={`role-badge role-badge--${role}`}>{roleLabels[role]}</span>
              <div className="tag-list">
                {muscles.map((muscle) => (
                  <span className="text-tag" key={muscle.id}>
                    {muscle.nameJa}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <section className="detail-section">
        <h3>動作概要</h3>
        <p>{exercise.description}</p>
      </section>

      <DetailList title="フォーム上の注意点" items={exercise.formTips} />
      <DetailList title="よくあるミス" items={exercise.commonMistakes} />
      <DetailList title="初心者向けポイント" items={exercise.beginnerTips} />

      <div className="disclaimer">
        <Info aria-hidden="true" />
        <span>教育・フィットネス学習用途の表示です。痛みや既往歴がある場合は専門家に相談してください。</span>
      </div>

      <div className="warning-note">
        <TriangleAlert aria-hidden="true" />
        <span>黄色の部位はフォーム確認ポイントです。</span>
      </div>
    </div>
  );
}
