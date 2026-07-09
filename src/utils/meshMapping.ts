import * as THREE from "three";
import { muscles } from "../data/muscles";
import type { Muscle } from "../types/workoutAnatomy";

const mappedMuscleIdsKey = "workoutMuscleIds";

export function normalizeMeshName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[\s.-]+/g, "_")
    .replace(/_{2,}/g, "_");
}

export function getModelMeshNames(scene: THREE.Object3D): string[] {
  const names = new Set<string>();

  scene.traverse((object) => {
    if ((object as THREE.Mesh).isMesh && object.name) {
      names.add(object.name);
    }
  });

  return [...names].sort((a, b) => a.localeCompare(b));
}

function getMuscleByMappedId(id: string): Muscle | null {
  return muscles.find((muscle) => muscle.id === id) ?? null;
}

function getAncestryText(object: THREE.Object3D): string {
  const names: string[] = [];
  let current: THREE.Object3D | null = object;

  while (current) {
    if (current.name) {
      names.push(current.name);
    }
    current = current.parent;
  }

  return names.join(" | ").toLowerCase().replace(/_/g, " ");
}

function matchImportedMuscleIds(text: string): string[] {
  const n = text.toLowerCase().replace(/_/g, " ");

  if (/rectus abdominis/.test(n)) {
    return ["rectus_abdominis"];
  }

  if (/transversus abdominis|transverse abdominis/.test(n)) {
    return ["transversus_abdominis"];
  }

  if (/external oblique|internal oblique|obliques/.test(n)) {
    return ["external_oblique"];
  }

  if (/iliacus|psoas|iliopsoas/.test(n)) {
    return ["iliopsoas"];
  }

  if (n.includes("hand and wrist") || n.includes("forearm")) {
    return ["forearm_flexors"];
  }

  if (n.includes("arm - muscles")) {
    if (/triceps|anconeus/.test(n)) {
      return ["triceps_brachii"];
    }
    if (/biceps/.test(n)) {
      return ["biceps_brachii"];
    }
    return ["brachialis"];
  }

  if (n.includes("pectoral girdle")) {
    if (/deltoid/.test(n)) {
      if (/anterior|clavicular/.test(n)) {
        return ["anterior_deltoid"];
      }
      if (/posterior|spinal/.test(n)) {
        return ["posterior_deltoid"];
      }
      if (/middle|lateral|acromial/.test(n)) {
        return ["middle_deltoid"];
      }
      return ["anterior_deltoid", "middle_deltoid", "posterior_deltoid"];
    }
    if (/pectoralis/.test(n)) {
      return ["pectoralis_major"];
    }
    if (/trapezius/.test(n)) {
      return ["trapezius"];
    }
    if (/latissimus/.test(n)) {
      return ["latissimus_dorsi"];
    }
    if (/rhomboid/.test(n)) {
      return ["rhomboids"];
    }
  }

  if (/gluteus maximus/.test(n)) {
    return ["gluteus_maximus"];
  }

  if (/quadriceps|rectus femoris|vastus|articularis genus/.test(n)) {
    return ["quadriceps"];
  }

  if (/biceps femoris|semitendinosus|semimembranosus/.test(n)) {
    return ["hamstrings"];
  }

  if (/adductor (longus|brevis|magnus)|pectineus|gracilis|sartorius|pes anserinus/.test(n)) {
    return ["adductors"];
  }

  if (/gastrocnemius|soleus|plantaris|calcaneal tendon|popliteus/.test(n)) {
    return ["gastrocnemius"];
  }

  return [];
}

function getMappedMuscleIds(object: THREE.Object3D): string[] {
  const ids = object.userData[mappedMuscleIdsKey];
  if (Array.isArray(ids)) {
    return ids.filter((id): id is string => typeof id === "string");
  }

  const importedIds = matchImportedMuscleIds(getAncestryText(object));
  if (importedIds.length > 0) {
    object.userData[mappedMuscleIdsKey] = importedIds;
  }

  return importedIds;
}

function annotateImportedMuscles(scene: THREE.Object3D): void {
  scene.traverse((object) => {
    if (!(object as THREE.Mesh).isMesh) {
      return;
    }

    getMappedMuscleIds(object);
  });
}

function getSideMarkerCounts(scene: THREE.Object3D): { left: number; right: number } {
  let left = 0;
  let right = 0;

  scene.traverse((object) => {
    if (!object.name) {
      return;
    }

    const name = object.name.toLowerCase();
    if (/(^|[\s._-])(l|left)($|[\s._-])/.test(name)) {
      left += 1;
    }
    if (/(^|[\s._-])(r|right)($|[\s._-])/.test(name)) {
      right += 1;
    }
  });

  return { left, right };
}
function mirrorSingleSidedModel(scene: THREE.Object3D): void {
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const crossesMidline = box.min.x < 0 && box.max.x > 0;
  const sideMarkers = getSideMarkerCounts(scene);
  const hasSingleNamedSide =
    (sideMarkers.right >= 8 && sideMarkers.left === 0) || (sideMarkers.left >= 8 && sideMarkers.right === 0);

  if ((crossesMidline && !hasSingleNamedSide) || size.x === 0) {
    return;
  }

  const mirror = new THREE.Group();
  mirror.name = "MirrorLeft";

  for (const child of [...scene.children]) {
    const clone = child.clone(true);
    clone.traverse((object) => {
      object.userData.isMirroredMuscle = true;
    });
    mirror.add(clone);
  }

  mirror.scale.x = -1;
  scene.add(mirror);
  scene.updateMatrixWorld(true);
}

export function resolveMuscleByMeshName(name: string): Muscle | null {
  const normalizedName = normalizeMeshName(name);

  for (const muscle of muscles) {
    const aliases = muscle.meshNames.map(normalizeMeshName);
    if (aliases.includes(normalizedName)) {
      return muscle;
    }

    if (aliases.some((alias) => normalizedName.includes(alias) || alias.includes(normalizedName))) {
      return muscle;
    }
  }

  return null;
}

export function resolveMuscleFromObject(object: THREE.Object3D): Muscle | null {
  let current: THREE.Object3D | null = object;

  while (current) {
    const mappedIds = getMappedMuscleIds(current);
    const mappedMatch = mappedIds.map(getMuscleByMappedId).find((muscle): muscle is Muscle => muscle !== null);
    if (mappedMatch) {
      return mappedMatch;
    }

    const match = resolveMuscleByMeshName(current.name);
    if (match) {
      return match;
    }

    current = current.parent;
  }

  return null;
}

export function getMuscleMeshes(scene: THREE.Object3D, muscle: Muscle): THREE.Mesh[] {
  const aliases = muscle.meshNames.map(normalizeMeshName);
  const meshes: THREE.Mesh[] = [];

  scene.traverse((object) => {
    if (!(object as THREE.Mesh).isMesh) {
      return;
    }

    const namesToCheck = [object.name, object.parent?.name ?? ""].map(normalizeMeshName);
    const mappedIds = getMappedMuscleIds(object);

    if (
      mappedIds.includes(muscle.id) ||
      namesToCheck.some((name) => aliases.includes(name) || aliases.some((alias) => name.includes(alias)))
    ) {
      meshes.push(object as THREE.Mesh);
    }
  });

  return meshes;
}

export function getMuscleWorldBox(scene: THREE.Object3D, muscle: Muscle): THREE.Box3 | null {
  const meshes = getMuscleMeshes(scene, muscle);
  if (meshes.length === 0) {
    return null;
  }

  const box = new THREE.Box3();
  for (const mesh of meshes) {
    box.expandByObject(mesh);
  }

  return box;
}

export function getMuscleWorldCenter(scene: THREE.Object3D, muscle: Muscle): THREE.Vector3 | null {
  const box = getMuscleWorldBox(scene, muscle);
  if (!box) {
    return null;
  }

  return box.getCenter(new THREE.Vector3());
}

export function normalizeAnatomyScene(scene: THREE.Object3D): THREE.Object3D {
  mirrorSingleSidedModel(scene);
  annotateImportedMuscles(scene);

  const box = new THREE.Box3().setFromObject(scene);
  const size = box.getSize(new THREE.Vector3());
  const maxDimension = Math.max(size.x, size.y, size.z);

  if (Number.isFinite(maxDimension) && maxDimension > 0) {
    const scale = 3.7 / maxDimension;
    scene.scale.multiplyScalar(scale);
    scene.updateMatrixWorld(true);
  }

  const normalizedBox = new THREE.Box3().setFromObject(scene);
  const center = normalizedBox.getCenter(new THREE.Vector3());
  scene.position.sub(center);
  scene.updateMatrixWorld(true);

  return scene;
}