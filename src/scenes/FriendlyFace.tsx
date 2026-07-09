import { useMemo } from "react";
import * as THREE from "three";

export function FriendlyFace() {
  const materials = useMemo(
    () => ({
      skin: new THREE.MeshStandardMaterial({
        color: new THREE.Color("#f1c6a7"),
        roughness: 0.62,
        metalness: 0.01,
      }),
      cheek: new THREE.MeshStandardMaterial({
        color: new THREE.Color("#f2a5a0"),
        emissive: new THREE.Color("#d86d6a"),
        emissiveIntensity: 0.08,
        roughness: 0.7,
      }),
      hair: new THREE.MeshStandardMaterial({
        color: new THREE.Color("#3b2a22"),
        roughness: 0.76,
        metalness: 0,
      }),
      eye: new THREE.MeshStandardMaterial({
        color: new THREE.Color("#202124"),
        roughness: 0.35,
        metalness: 0,
      }),
      smile: new THREE.MeshStandardMaterial({
        color: new THREE.Color("#73382e"),
        roughness: 0.45,
        metalness: 0,
      }),
    }),
    [],
  );

  return (
    <group name="friendly_male_face" position={[0, 1.68, 0.16]} scale={0.62}>
      <mesh castShadow receiveShadow material={materials.skin} position={[0, 0, 0]}>
        <sphereGeometry args={[0.34, 32, 24]} />
      </mesh>
      <mesh castShadow receiveShadow material={materials.hair} position={[0, 0.2, -0.02]} scale={[1.03, 0.58, 0.9]}>
        <sphereGeometry args={[0.35, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
      </mesh>
      <mesh castShadow receiveShadow material={materials.skin} position={[-0.31, 0, 0.02]} scale={[0.42, 0.58, 0.28]}>
        <sphereGeometry args={[0.11, 16, 12]} />
      </mesh>
      <mesh castShadow receiveShadow material={materials.skin} position={[0.31, 0, 0.02]} scale={[0.42, 0.58, 0.28]}>
        <sphereGeometry args={[0.11, 16, 12]} />
      </mesh>
      <mesh material={materials.eye} position={[-0.11, 0.06, 0.3]} scale={[1, 0.75, 0.42]}>
        <sphereGeometry args={[0.035, 16, 10]} />
      </mesh>
      <mesh material={materials.eye} position={[0.11, 0.06, 0.3]} scale={[1, 0.75, 0.42]}>
        <sphereGeometry args={[0.035, 16, 10]} />
      </mesh>
      <mesh material={materials.skin} position={[0, -0.03, 0.33]} scale={[0.62, 0.9, 0.45]}>
        <sphereGeometry args={[0.055, 16, 10]} />
      </mesh>
      <mesh material={materials.smile} position={[0, -0.12, 0.31]} rotation={[0, 0, Math.PI]} scale={[1, 0.52, 1]}>
        <torusGeometry args={[0.1, 0.01, 8, 28, Math.PI]} />
      </mesh>
      <mesh material={materials.cheek} position={[-0.16, -0.06, 0.31]} scale={[1.4, 0.75, 0.25]}>
        <sphereGeometry args={[0.035, 16, 8]} />
      </mesh>
      <mesh material={materials.cheek} position={[0.16, -0.06, 0.31]} scale={[1.4, 0.75, 0.25]}>
        <sphereGeometry args={[0.035, 16, 8]} />
      </mesh>
      <mesh castShadow receiveShadow material={materials.skin} position={[0, -0.36, -0.02]} scale={[1, 0.72, 1]}>
        <cylinderGeometry args={[0.11, 0.14, 0.26, 24]} />
      </mesh>
    </group>
  );
}