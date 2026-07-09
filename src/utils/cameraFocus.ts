import * as THREE from "three";
import { getMuscleById } from "../data/muscleMap";
import { getMuscleWorldBox, getMuscleWorldCenter } from "./meshMapping";
import type { CameraView } from "../types/workoutAnatomy";

const viewDirections: Record<CameraView, THREE.Vector3> = {
  front: new THREE.Vector3(0, 0.18, 1),
  back: new THREE.Vector3(0, 0.18, -1),
  left: new THREE.Vector3(-1, 0.12, 0),
  right: new THREE.Vector3(1, 0.12, 0),
  oblique: new THREE.Vector3(0.78, 0.34, 0.88),
};

export function getFocusTarget(scene: THREE.Object3D | null, muscleId: string | null): THREE.Vector3 {
  if (scene && muscleId) {
    const muscle = getMuscleById(muscleId);
    const center = muscle ? getMuscleWorldCenter(scene, muscle) : null;
    if (center) {
      return center;
    }
  }

  if (scene) {
    scene.updateMatrixWorld(true);
    return new THREE.Box3().setFromObject(scene).getCenter(new THREE.Vector3());
  }

  return new THREE.Vector3(0, 0, 0);
}

export function getFocusDistance(scene: THREE.Object3D | null, muscleId: string | null): number {
  if (scene && muscleId) {
    const muscle = getMuscleById(muscleId);
    const box = muscle ? getMuscleWorldBox(scene, muscle) : null;
    if (box) {
      const size = box.getSize(new THREE.Vector3()).length();
      return Math.max(2.4, Math.min(4.3, size * 4.2));
    }
  }

  if (scene) {
    scene.updateMatrixWorld(true);
    const size = new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3());
    const maxDimension = Math.max(size.x, size.y, size.z);
    if (Number.isFinite(maxDimension) && maxDimension > 0) {
      return Math.max(6.2, maxDimension * 1.75);
    }
  }

  return 6.2;
}

export function getCameraPosition(cameraView: CameraView, target: THREE.Vector3, distance: number): THREE.Vector3 {
  const direction = viewDirections[cameraView].clone().normalize();
  return target.clone().add(direction.multiplyScalar(distance));
}
