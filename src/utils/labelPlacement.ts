// ============================================================================
// ラベル配置ユーティリティ
// 筋肉のバウンディングボックスからラベルのアンカー点(やや上)を求める。
// ============================================================================
import * as THREE from 'three';

/** Box3 の中心をやや上げた点をラベルアンカーとして返す */
export function labelAnchorFromBox(box: THREE.Box3): [number, number, number] {
  const c = new THREE.Vector3();
  box.getCenter(c);
  const size = new THREE.Vector3();
  box.getSize(size);
  return [c.x, c.y + size.y * 0.35, c.z];
}
