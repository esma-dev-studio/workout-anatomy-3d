import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type DevMusclePart = {
  id: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale: [number, number, number];
  mirrorX?: boolean;
};

type DevelopmentMuscleModelProps = {
  onSceneReady: (scene: THREE.Object3D | null) => void;
};

const halfTurn = Math.PI;
const quarterTurn = Math.PI / 2;

const devMuscleParts: DevMusclePart[] = [
  { id: "pectoralis_major", position: [0.28, 0.9, 0.42], rotation: [0.12, 0.18, quarterTurn], scale: [0.2, 0.38, 0.07], mirrorX: true },
  { id: "rectus_abdominis", position: [0, 0.23, 0.44], scale: [0.25, 0.52, 0.07] },
  { id: "transversus_abdominis", position: [0.36, 0.14, 0.28], rotation: [0, 0.14, 0.1], scale: [0.14, 0.42, 0.05], mirrorX: true },
  { id: "external_oblique", position: [0.46, 0.18, 0.34], rotation: [0.15, 0.24, -0.28], scale: [0.16, 0.48, 0.05], mirrorX: true },
  { id: "iliopsoas", position: [0.22, -0.33, 0.28], rotation: [0.15, 0, -0.18], scale: [0.12, 0.34, 0.05], mirrorX: true },

  { id: "latissimus_dorsi", position: [0.42, 0.42, -0.38], rotation: [-0.12, -0.22, -0.26], scale: [0.22, 0.72, 0.07], mirrorX: true },
  { id: "trapezius", position: [0, 1.08, -0.36], rotation: [0.08, 0, quarterTurn], scale: [0.2, 0.52, 0.07] },
  { id: "rhomboids", position: [0.26, 0.82, -0.42], rotation: [-0.05, 0.16, -0.52], scale: [0.14, 0.3, 0.05], mirrorX: true },
  { id: "erector_spinae", position: [0.13, 0.1, -0.46], rotation: [0, 0, 0.03], scale: [0.08, 0.9, 0.05], mirrorX: true },

  { id: "anterior_deltoid", position: [0.72, 1.03, 0.35], rotation: [0.22, 0.1, 0.28], scale: [0.14, 0.26, 0.07], mirrorX: true },
  { id: "middle_deltoid", position: [0.82, 0.98, 0.04], rotation: [0, 0, 0.08], scale: [0.16, 0.28, 0.08], mirrorX: true },
  { id: "posterior_deltoid", position: [0.74, 0.98, -0.33], rotation: [-0.18, -0.12, -0.22], scale: [0.14, 0.25, 0.07], mirrorX: true },
  { id: "biceps_brachii", position: [0.94, 0.48, 0.28], rotation: [0.06, 0.02, 0.08], scale: [0.1, 0.42, 0.06], mirrorX: true },
  { id: "brachialis", position: [0.98, 0.36, 0.16], rotation: [0, 0, 0.04], scale: [0.08, 0.3, 0.05], mirrorX: true },
  { id: "triceps_brachii", position: [0.93, 0.46, -0.22], rotation: [-0.04, 0, -0.08], scale: [0.11, 0.44, 0.06], mirrorX: true },
  { id: "forearm_flexors", position: [1.02, -0.02, 0.08], rotation: [0, 0, 0.02], scale: [0.09, 0.43, 0.05], mirrorX: true },

  { id: "gluteus_maximus", position: [0.26, -0.45, -0.34], rotation: [-0.15, 0.08, 0.12], scale: [0.2, 0.36, 0.1], mirrorX: true },
  { id: "quadriceps", position: [0.27, -1.08, 0.2], rotation: [0.08, 0, 0.02], scale: [0.16, 0.72, 0.08], mirrorX: true },
  { id: "hamstrings", position: [0.29, -1.08, -0.22], rotation: [-0.05, 0, -0.02], scale: [0.14, 0.68, 0.07], mirrorX: true },
  { id: "adductors", position: [0.12, -1.08, 0.02], rotation: [0, 0.02, 0.08], scale: [0.09, 0.58, 0.05], mirrorX: true },
  { id: "gastrocnemius", position: [0.24, -1.88, -0.16], rotation: [-0.08, 0, 0.03], scale: [0.12, 0.46, 0.07], mirrorX: true },

  { id: "shoulder_joint", position: [0.82, 1.04, 0.16], scale: [0.12, 0.12, 0.12], mirrorX: true },
  { id: "elbow", position: [1.0, 0.24, 0.04], scale: [0.09, 0.09, 0.09], mirrorX: true },
  { id: "wrist", position: [1.03, -0.36, 0.08], scale: [0.08, 0.08, 0.08], mirrorX: true },
  { id: "knee", position: [0.27, -1.52, 0.08], scale: [0.1, 0.1, 0.1], mirrorX: true },
  { id: "lower_back", position: [0, -0.08, -0.42], rotation: [0, 0, quarterTurn], scale: [0.16, 0.44, 0.06] },
];

function createAnatomyProxyGeometry(radialSegments = 18, heightSegments = 14): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let yIndex = 0; yIndex <= heightSegments; yIndex += 1) {
    const t = yIndex / heightSegments;
    const y = (t - 0.5) * 2;
    const baseRadius = Math.pow(Math.sin(t * Math.PI), 0.58);
    const taper = 0.82 + 0.18 * Math.cos((t - 0.5) * Math.PI);

    for (let radialIndex = 0; radialIndex < radialSegments; radialIndex += 1) {
      const angle = (radialIndex / radialSegments) * Math.PI * 2;
      const fiberGroove = 1 + 0.08 * Math.sin(angle * 2 + t * Math.PI);
      const x = Math.cos(angle) * baseRadius * taper * fiberGroove;
      const z = Math.sin(angle) * baseRadius * (0.62 + 0.08 * Math.cos(t * Math.PI * 2));
      positions.push(x, y, z);
    }
  }

  for (let yIndex = 0; yIndex < heightSegments; yIndex += 1) {
    for (let radialIndex = 0; radialIndex < radialSegments; radialIndex += 1) {
      const current = yIndex * radialSegments + radialIndex;
      const next = yIndex * radialSegments + ((radialIndex + 1) % radialSegments);
      const below = (yIndex + 1) * radialSegments + radialIndex;
      const belowNext = (yIndex + 1) * radialSegments + ((radialIndex + 1) % radialSegments);
      indices.push(current, below, next, next, below, belowNext);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function getMirroredParts(part: DevMusclePart): DevMusclePart[] {
  if (!part.mirrorX) {
    return [part];
  }

  const [x, y, z] = part.position;
  const [rx = 0, ry = 0, rz = 0] = part.rotation ?? [0, 0, 0];

  return [
    { ...part, position: [x, y, z], rotation: [rx, ry, rz] },
    { ...part, position: [-x, y, z], rotation: [rx, -ry, -rz] },
  ];
}

export function DevelopmentMuscleModel({ onSceneReady }: DevelopmentMuscleModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const geometry = useMemo(() => createAnatomyProxyGeometry(), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#8d929a"),
        roughness: 0.72,
        metalness: 0.02,
        transparent: true,
        opacity: 0.42,
      }),
    [],
  );
  const renderedParts = useMemo(() => devMuscleParts.flatMap(getMirroredParts), []);

  useLayoutEffect(() => {
    onSceneReady(groupRef.current);
    return () => onSceneReady(null);
  }, [onSceneReady]);

  return (
    <group ref={groupRef} name="development_muscle_proxy" position={[0, 0.15, 0]}>
      {renderedParts.map((part, index) => (
        <mesh
          castShadow
          receiveShadow
          geometry={geometry}
          key={`${part.id}-${index}`}
          material={material}
          name={part.id}
          position={part.position}
          rotation={part.rotation ?? [0, 0, 0]}
          scale={part.scale}
        />
      ))}
    </group>
  );
}