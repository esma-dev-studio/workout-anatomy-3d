import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { getExerciseById, getTargetMap } from "../data/muscleMap";
import { muscles } from "../data/muscles";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";
import { createGlowMaterial, createHighlightMaterial, createIsolatedMaterial } from "../utils/highlightStyle";
import type { ExerciseMuscleMap } from "../types/workoutAnatomy";
import { resolveMuscleFromObject } from "../utils/meshMapping";

const glowMeshKey = "workoutGlowMesh";

type MuscleHighlighterProps = {
  scene: THREE.Object3D;
};

function disposeDynamicMaterial(mesh: THREE.Mesh) {
  const material = mesh.userData.dynamicHighlightMaterial as THREE.Material | undefined;
  if (material) {
    material.dispose();
    mesh.userData.dynamicHighlightMaterial = undefined;
  }
}

function disposeGlowMesh(mesh: THREE.Mesh) {
  const glowMesh = mesh.userData[glowMeshKey] as THREE.Mesh | undefined;
  if (!glowMesh) {
    return;
  }

  mesh.remove(glowMesh);
  const material = glowMesh.material;
  if (Array.isArray(material)) {
    material.forEach((item) => item.dispose());
  } else {
    material.dispose();
  }
  mesh.userData[glowMeshKey] = undefined;
}

function attachGlowMesh(mesh: THREE.Mesh, target: ExerciseMuscleMap, selected: boolean) {
  const glowMaterial = createGlowMaterial(target, selected);
  const glowMesh = new THREE.Mesh(mesh.geometry, glowMaterial);

  glowMesh.name = `${mesh.name || "muscle"}_glow`;
  glowMesh.userData.isWorkoutGlow = true;
  glowMesh.renderOrder = 20;
  glowMesh.scale.setScalar(selected ? 1.055 : 1.035);
  glowMesh.raycast = () => null;

  mesh.add(glowMesh);
  mesh.userData[glowMeshKey] = glowMesh;
}

export function MuscleHighlighter({ scene }: MuscleHighlighterProps) {
  const selectedExerciseId = useWorkoutAnatomyStore((state) => state.selectedExerciseId);
  const selectedMuscleId = useWorkoutAnatomyStore((state) => state.selectedMuscleId);
  const displayMode = useWorkoutAnatomyStore((state) => state.displayMode);
  const opacity = useWorkoutAnatomyStore((state) => state.opacity);
  const isolatedMuscleId = useWorkoutAnatomyStore((state) => state.isolatedMuscleId);

  const targetMap = useMemo(() => {
    const exercise = getExerciseById(selectedExerciseId);
    return getTargetMap(exercise, displayMode);
  }, [displayMode, selectedExerciseId]);

  useEffect(() => {
    scene.traverse((object) => {
      if (!(object as THREE.Mesh).isMesh || object.userData.isWorkoutGlow) {
        return;
      }

      const mesh = object as THREE.Mesh;
      const muscle = resolveMuscleFromObject(mesh);
      const target = muscle ? targetMap.get(muscle.id) : undefined;
      const isSelected = Boolean(muscle && muscle.id === selectedMuscleId);
      const isIsolated = Boolean(isolatedMuscleId);

      mesh.userData.muscleId = muscle?.id ?? null;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      disposeGlowMesh(mesh);
      disposeDynamicMaterial(mesh);

      const nextMaterial = isIsolated
        ? createIsolatedMaterial(Boolean(muscle && muscle.id === isolatedMuscleId))
        : createHighlightMaterial(target, opacity, isSelected);

      nextMaterial.name = muscle ? `highlight_${muscle.id}` : "highlight_unmapped";
      mesh.userData.dynamicHighlightMaterial = nextMaterial;
      mesh.material = nextMaterial;

      if (!isIsolated && target) {
        attachGlowMesh(mesh, target, isSelected);
      }
    });

    return () => {
      scene.traverse((object) => {
        if ((object as THREE.Mesh).isMesh && !object.userData.isWorkoutGlow) {
          const mesh = object as THREE.Mesh;
          disposeGlowMesh(mesh);
          disposeDynamicMaterial(mesh);
        }
      });
    };
  }, [isolatedMuscleId, opacity, scene, selectedMuscleId, targetMap]);

  useEffect(() => {
    const mappedIds = new Set(muscles.map((muscle) => muscle.id));
    scene.traverse((object) => {
      if ((object as THREE.Mesh).isMesh && !object.userData.isWorkoutGlow) {
        const muscleId = (object as THREE.Mesh).userData.muscleId as string | null;
        if (muscleId && !mappedIds.has(muscleId)) {
          (object as THREE.Mesh).userData.muscleId = null;
        }
      }
    });
  }, [scene]);

  return null;
}