import * as THREE from "three";
import type { ExerciseMuscleMap, MuscleRole } from "../types/workoutAnatomy";

type RoleStyle = {
  color: string;
  emissive: string;
  emissiveIntensity: number;
  glow: string;
  glowOpacity: number;
  opacity: number;
  roughness: number;
  metalness: number;
};

export const roleLabels: Record<MuscleRole, string> = {
  primary: "主働筋",
  secondary: "補助筋",
  stabilizer: "安定筋",
  warning: "注意部位",
};

export const roleStyles: Record<MuscleRole, RoleStyle> = {
  primary: {
    color: "#ffb085",
    emissive: "#ff6a3d",
    emissiveIntensity: 0.88,
    glow: "#ff7a3d",
    glowOpacity: 0.34,
    opacity: 1,
    roughness: 0.4,
    metalness: 0.02,
  },
  secondary: {
    color: "#6be7ff",
    emissive: "#20c8ff",
    emissiveIntensity: 0.64,
    glow: "#27d8ff",
    glowOpacity: 0.26,
    opacity: 0.96,
    roughness: 0.42,
    metalness: 0.02,
  },
  stabilizer: {
    color: "#a7ff8d",
    emissive: "#5ee85e",
    emissiveIntensity: 0.46,
    glow: "#8cff6a",
    glowOpacity: 0.2,
    opacity: 0.9,
    roughness: 0.48,
    metalness: 0.01,
  },
  warning: {
    color: "#ffe08a",
    emissive: "#ffb02e",
    emissiveIntensity: 0.42,
    glow: "#ffc857",
    glowOpacity: 0.16,
    opacity: 0.96,
    roughness: 0.42,
    metalness: 0.01,
  },
};

export function createHighlightMaterial(target: ExerciseMuscleMap | undefined, fallbackOpacity: number, selected: boolean): THREE.MeshStandardMaterial {
  if (!target) {
    const calmOpacity = Math.max(fallbackOpacity, 0.34);
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color("#b9aaa2"),
      emissive: new THREE.Color("#211816"),
      emissiveIntensity: 0.08,
      transparent: true,
      opacity: calmOpacity,
      roughness: 0.78,
      metalness: 0.01,
      depthWrite: calmOpacity > 0.45,
    });
  }

  const style = roleStyles[target.role];
  const intensityBoost = Math.max(1.05, Math.min(1.34, 1 + target.intensity * 0.07));
  const color = new THREE.Color(style.color).multiplyScalar(intensityBoost);
  const emissive = new THREE.Color(style.emissive);

  return new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: selected ? style.emissiveIntensity * 1.55 : style.emissiveIntensity,
    transparent: style.opacity < 1,
    opacity: selected ? 1 : style.opacity,
    roughness: selected ? Math.max(0.28, style.roughness - 0.1) : style.roughness,
    metalness: style.metalness,
    depthWrite: target.role === "primary" || selected,
    toneMapped: false,
  });
}

export function createGlowMaterial(target: ExerciseMuscleMap, selected: boolean): THREE.MeshBasicMaterial {
  const style = roleStyles[target.role];
  const intensityBoost = Math.max(1, Math.min(1.55, 0.9 + target.intensity * 0.12));

  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(style.glow).multiplyScalar(intensityBoost),
    transparent: true,
    opacity: selected ? Math.min(0.58, style.glowOpacity * 1.65) : style.glowOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    toneMapped: false,
  });
}

export function createIsolatedMaterial(active: boolean): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(active ? "#fff1d6" : "#938a84"),
    emissive: new THREE.Color(active ? "#ffb347" : "#171210"),
    emissiveIntensity: active ? 0.52 : 0.04,
    transparent: !active,
    opacity: active ? 1 : 0.12,
    roughness: 0.58,
    metalness: 0.02,
    depthWrite: active,
    toneMapped: false,
  });
}