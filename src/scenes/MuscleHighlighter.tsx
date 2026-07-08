// ============================================================================
// ハイライトの適用
// 現在の種目の役割・選択・単独表示・表示モード・不透明度から、
// 各筋肉メッシュの材質(色・発光・不透明度・表示)を更新する。
// ============================================================================
import * as THREE from 'three';
import type { DisplayMode, MuscleRole } from '../types/workoutAnatomy';
import { styleFor, type HighlightState } from '../utils/highlightStyle';

export interface HighlightInput {
  /** muscleId → 実メッシュ配列 */
  meshesByMuscle: Map<string, THREE.Mesh[]>;
  /** 対応の無い(文脈用)メッシュ */
  contextMeshes: THREE.Mesh[];
}

export interface HighlightParams {
  roleMap: Record<string, { role: MuscleRole; intensity: number }>;
  selectedMuscleId: string | null;
  isolatedMuscleId: string | null;
  displayMode: DisplayMode;
  opacity: number;
}

function resolveState(
  muscleId: string,
  p: HighlightParams,
): { state: HighlightState | 'hidden'; intensity: number } {
  if (p.isolatedMuscleId && muscleId !== p.isolatedMuscleId) return { state: 'hidden', intensity: 1 };
  if (muscleId === p.selectedMuscleId) return { state: 'selected', intensity: 5 };

  const entry = p.roleMap[muscleId];
  const role = entry?.role;
  const intensity = entry?.intensity ?? 1;

  if (role === 'primary') return { state: 'primary', intensity };
  if (role === 'secondary')
    return { state: p.displayMode === 'primaryOnly' ? 'context' : 'secondary', intensity };
  if (role === 'stabilizer')
    return { state: p.displayMode === 'primaryOnly' ? 'context' : 'stabilizer', intensity };
  // 役割なし(または warning=メッシュ無し) → 文脈
  return { state: 'context', intensity: 1 };
}

function paintMesh(mesh: THREE.Mesh, state: HighlightState, intensity: number, opacity: number) {
  const s = styleFor(state, intensity, opacity);
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  for (const mat of mats) {
    const m = mat as THREE.MeshStandardMaterial;
    if (m.color) m.color.set(s.color);
    if (m.emissive) {
      m.emissive.set(s.emissive);
      m.emissiveIntensity = s.emissiveIntensity;
    }
    m.transparent = s.transparent;
    m.opacity = s.opacity;
    m.depthWrite = !s.transparent;
  }
}

export function applyHighlight(input: HighlightInput, p: HighlightParams) {
  for (const [muscleId, meshes] of input.meshesByMuscle) {
    const { state, intensity } = resolveState(muscleId, p);
    for (const mesh of meshes) {
      if (state === 'hidden') {
        mesh.visible = false;
        continue;
      }
      mesh.visible = true;
      paintMesh(mesh, state, intensity, p.opacity);
    }
  }
  // 文脈メッシュ: 単独表示中は隠す。それ以外は薄く表示。
  const contextVisible = !p.isolatedMuscleId;
  for (const mesh of input.contextMeshes) {
    mesh.visible = contextVisible;
    if (contextVisible) paintMesh(mesh, 'context', 1, p.opacity);
  }
}
