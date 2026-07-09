import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { getExerciseById, getMuscleById, getVisibleTargets } from "../data/muscleMap";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";
import { roleLabels, roleStyles } from "../utils/highlightStyle";
import { getLabelPosition } from "../utils/labelPlacement";
import type { MuscleRole } from "../types/workoutAnatomy";

type LabelOverlayProps = {
  scene: THREE.Object3D;
};

type LabelSpriteProps = {
  label: string;
  role: MuscleRole;
  position: THREE.Vector3;
  onSelect: () => void;
};

function createLabelTexture(label: string, role: MuscleRole): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 112;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const style = roleStyles[role];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(17, 19, 24, 0.92)";
    ctx.strokeStyle = style.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#eff3f7";
    ctx.font = '700 28px "Noto Sans JP", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, canvas.width / 2, 44, 270);
    ctx.fillStyle = "#a5adb8";
    ctx.font = '500 18px "Noto Sans JP", sans-serif';
    ctx.fillText(roleLabels[role], canvas.width / 2, 76, 240);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function LabelSprite({ label, role, position, onSelect }: LabelSpriteProps) {
  const texture = useMemo(() => createLabelTexture(label, role), [label, role]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  return (
    <sprite position={position} scale={[0.72, 0.25, 1]} onPointerDown={(event) => { event.stopPropagation(); onSelect(); }}>
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
    </sprite>
  );
}

export function LabelOverlay({ scene }: LabelOverlayProps) {
  const selectedExerciseId = useWorkoutAnatomyStore((state) => state.selectedExerciseId);
  const selectedMuscleId = useWorkoutAnatomyStore((state) => state.selectedMuscleId);
  const displayMode = useWorkoutAnatomyStore((state) => state.displayMode);
  const labelMode = useWorkoutAnatomyStore((state) => state.labelMode);
  const setSelectedMuscleId = useWorkoutAnatomyStore((state) => state.setSelectedMuscleId);

  if (labelMode === "none") {
    return null;
  }

  const exercise = getExerciseById(selectedExerciseId);
  const visibleTargets = getVisibleTargets(exercise, displayMode);
  const labels = visibleTargets.filter((target) => {
    if (target.muscleId === selectedMuscleId) {
      return true;
    }

    return labelMode === "all" || target.role === "primary";
  });

  if (selectedMuscleId && !labels.some((target) => target.muscleId === selectedMuscleId)) {
    const selectedTarget = exercise.targetMuscles.find((target) => target.muscleId === selectedMuscleId);
    if (selectedTarget) {
      labels.push(selectedTarget);
    }
  }

  return (
    <>
      {labels.map((target) => {
        const muscle = getMuscleById(target.muscleId);
        if (!muscle) {
          return null;
        }

        return (
          <LabelSprite
            key={`${target.muscleId}-${target.role}`}
            label={muscle.nameJa}
            role={target.role}
            position={getLabelPosition(scene, target.muscleId)}
            onSelect={() => setSelectedMuscleId(target.muscleId)}
          />
        );
      })}
    </>
  );
}