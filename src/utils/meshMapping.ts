// ============================================================================
// GLBメッシュ ↔ 筋肉(Muscle.id) の対応
//  - Three.js は glTF ノード名の空白を '_' に置換するため、'_'→空白で正規化
//  - メッシュの祖先すべての名前を連結して判定(グループ名も筋名も拾える)
//  - Muscle.meshNames のキーワードで一致を探す(データ駆動)
// ============================================================================
import type { Object3D } from 'three';
import { MUSCLES } from '../data/muscles';

const PATTERNS: { id: string; keys: string[] }[] = MUSCLES.filter(
  (m) => m.meshNames.length > 0,
).map((m) => ({ id: m.id, keys: m.meshNames.map((k) => k.toLowerCase()) }));

function normalize(text: string): string {
  return text.toLowerCase().replace(/_/g, ' ');
}

/** メッシュから祖先すべての名前を連結 */
export function ancestryText(obj: Object3D): string {
  const names: string[] = [];
  let n: Object3D | null = obj;
  while (n) {
    if (n.name) names.push(n.name);
    n = n.parent;
  }
  return names.join(' | ');
}

/**
 * 三角筋の「全体メッシュ」は前部/中部/後部の各パーツと重なるため、描画から除外する。
 * (パーツ側は "part of deltoid" を含む)
 */
export function isExcludedMesh(text: string): boolean {
  const n = normalize(text);
  return /deltoid/.test(n) && !/part of/.test(n);
}

/** メッシュ(祖先連結名)に対応する筋肉ID。対応が無ければ null(=文脈用の非対象筋) */
export function muscleIdForMesh(text: string): string | null {
  const n = normalize(text);
  for (const p of PATTERNS) {
    for (const key of p.keys) {
      if (n.includes(key)) return p.id;
    }
  }
  return null;
}
