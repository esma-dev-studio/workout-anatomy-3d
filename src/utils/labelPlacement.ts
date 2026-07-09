import * as THREE from "three";
import { getMuscleById } from "../data/muscleMap";
import { getMuscleWorldCenter } from "./meshMapping";

const fallbackPositions: Record<string, [number, number, number]> = {
  pectoralis_major: [0, 0.72, 0.76],
  latissimus_dorsi: [0, 0.55, -0.74],
  trapezius: [0, 1.15, -0.46],
  erector_spinae: [0, 0.18, -0.62],
  rhomboids: [0, 0.86, -0.62],
  anterior_deltoid: [0.72, 1.02, 0.38],
  middle_deltoid: [0.9, 0.96, 0.05],
  posterior_deltoid: [0.82, 0.94, -0.42],
  biceps_brachii: [0.98, 0.46, 0.44],
  brachialis: [1.02, 0.34, 0.26],
  triceps_brachii: [1, 0.44, -0.34],
  forearm_flexors: [1.2, 0.04, 0.18],
  rectus_abdominis: [0, 0.18, 0.7],
  transversus_abdominis: [0.52, 0.04, 0.55],
  external_oblique: [0.64, 0.12, 0.36],
  iliopsoas: [0.34, -0.36, 0.42],
  gluteus_maximus: [0, -0.48, -0.68],
  quadriceps: [0.36, -1.12, 0.42],
  hamstrings: [0.38, -1.06, -0.48],
  adductors: [0.12, -1.04, 0.12],
  gastrocnemius: [0.32, -2.0, -0.22],
  shoulder_joint: [0.82, 1.0, 0.2],
  wrist: [1.28, -0.12, 0.08],
  knee: [0.34, -1.54, 0.14],
  lower_back: [0, 0.0, -0.64],
  elbow: [1.12, 0.22, 0.1],
};

export function getLabelPosition(scene: THREE.Object3D, muscleId: string): THREE.Vector3 {
  const muscle = getMuscleById(muscleId);
  const center = muscle ? getMuscleWorldCenter(scene, muscle) : null;

  if (center) {
    return center.add(new THREE.Vector3(0, 0.08, 0));
  }

  const fallback = fallbackPositions[muscleId] ?? [0, 0, 0];
  return new THREE.Vector3(...fallback);
}
