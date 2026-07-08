// ============================================================================
// 実写筋肉モデル(muscles.glb / BodyParts3D由来)の読み込みと描画。
//  - 右半身のモデルを X ミラーして全身化
//  - バウンディングボックスから中心・スケールを算出してフレームに整列
//  - 各メッシュを筋肉ID(Muscle.id)へ対応づけ、対応の無いものは文脈メッシュに
//  - 三角筋の全体メッシュはパーツと重なるため除外
//  - ハイライトは MuscleHighlighter に委譲
// ============================================================================
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { useWorkoutStore, currentRoleMap } from '../store/workoutAnatomyStore';
import { EXERCISES_BY_ID } from '../data/exercises';
import { MUSCLES_URL, DRACO_PATH } from '../data/muscleMap';
import { ancestryText, isExcludedMesh, muscleIdForMesh } from '../utils/meshMapping';
import { labelAnchorFromBox } from '../utils/labelPlacement';
import { applyHighlight } from './MuscleHighlighter';

useGLTF.preload(MUSCLES_URL, DRACO_PATH);

const TARGET_HEIGHT = 1.6;
const MUSCLE_BASE = new THREE.Color('#8f544e');

interface Processed {
  root: THREE.Group;
  meshesByMuscle: Map<string, THREE.Mesh[]>;
  contextMeshes: THREE.Mesh[];
  fit: { scale: number; position: [number, number, number] };
  anchors: Record<string, [number, number, number]>;
}

function isMeshObj(o: THREE.Object3D): o is THREE.Mesh {
  return (o as THREE.Mesh).isMesh === true;
}

function process(scene: THREE.Object3D): Processed {
  const root = scene.clone(true) as THREE.Group;

  // 右半身のグループを複製しXミラーして左半身を生成
  const mirror = new THREE.Group();
  mirror.name = 'MirrorLeft';
  for (const child of [...root.children]) {
    mirror.add(child.clone(true));
  }
  mirror.scale.x = -1;
  root.add(mirror);

  const meshesByMuscle = new Map<string, THREE.Mesh[]>();
  const contextMeshes: THREE.Mesh[] = [];

  root.traverse((obj) => {
    if (!isMeshObj(obj)) return;
    const mesh = obj;
    const ancestry = ancestryText(mesh);

    // 材質を個別化(ハイライトで色/発光を変えるため)
    mesh.material = new THREE.MeshStandardMaterial({
      color: MUSCLE_BASE.clone(),
      roughness: 0.6,
      metalness: 0.02,
    });

    if (isExcludedMesh(ancestry)) {
      mesh.visible = false;
      mesh.userData.excluded = true;
      return;
    }
    const muscleId = muscleIdForMesh(ancestry);
    if (muscleId) {
      mesh.userData.muscleId = muscleId;
      if (!meshesByMuscle.has(muscleId)) meshesByMuscle.set(muscleId, []);
      meshesByMuscle.get(muscleId)!.push(mesh);
    } else {
      contextMeshes.push(mesh);
    }
  });

  // 正規化(中心を原点へ、全高を TARGET_HEIGHT に)
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const scale = size.y > 0 ? TARGET_HEIGHT / size.y : 1;
  const fit = {
    scale,
    position: [-center.x * scale, -center.y * scale + 0.05, -center.z * scale] as [
      number,
      number,
      number,
    ],
  };

  // 筋肉ごとのラベルアンカー(ワールド座標)
  const anchors: Record<string, [number, number, number]> = {};
  const b = new THREE.Box3();
  for (const [muscleId, meshes] of meshesByMuscle) {
    b.makeEmpty();
    for (const mesh of meshes) b.expandByObject(mesh);
    if (b.isEmpty()) continue;
    const local = labelAnchorFromBox(b);
    anchors[muscleId] = [
      fit.position[0] + local[0] * scale,
      fit.position[1] + local[1] * scale,
      fit.position[2] + local[2] * scale,
    ];
  }

  return { root, meshesByMuscle, contextMeshes, fit, anchors };
}

export function MuscleModel() {
  const { scene } = useGLTF(MUSCLES_URL, DRACO_PATH);
  const processed = useMemo(() => process(scene), [scene]);

  const setMuscleAnchors = useWorkoutStore((s) => s.setMuscleAnchors);
  const setModelReady = useWorkoutStore((s) => s.setModelReady);
  const selectMuscle = useWorkoutStore((s) => s.selectMuscle);

  const selectedExerciseId = useWorkoutStore((s) => s.selectedExerciseId);
  const selectedMuscleId = useWorkoutStore((s) => s.selectedMuscleId);
  const isolatedMuscleId = useWorkoutStore((s) => s.isolatedMuscleId);
  const displayMode = useWorkoutStore((s) => s.displayMode);
  const opacity = useWorkoutStore((s) => s.opacity);

  useEffect(() => {
    setMuscleAnchors(processed.anchors);
    setModelReady(true);
  }, [processed, setMuscleAnchors, setModelReady]);

  useEffect(() => {
    const exercise = selectedExerciseId ? EXERCISES_BY_ID[selectedExerciseId] : undefined;
    applyHighlight(
      { meshesByMuscle: processed.meshesByMuscle, contextMeshes: processed.contextMeshes },
      {
        roleMap: currentRoleMap(exercise),
        selectedMuscleId,
        isolatedMuscleId,
        displayMode,
        opacity,
      },
    );
  }, [processed, selectedExerciseId, selectedMuscleId, isolatedMuscleId, displayMode, opacity]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 5) return;
    e.stopPropagation();
    const muscleId = (e.object.userData.muscleId as string | undefined) ?? null;
    selectMuscle(muscleId, !!muscleId);
  };

  return (
    <group
      position={processed.fit.position}
      scale={processed.fit.scale}
      onClick={handleClick}
    >
      <primitive object={processed.root} />
    </group>
  );
}
