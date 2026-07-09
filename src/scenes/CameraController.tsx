import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls as OrbitControlsImpl } from "three/examples/jsm/controls/OrbitControls.js";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";
import { getCameraPosition, getFocusDistance, getFocusTarget } from "../utils/cameraFocus";

type CameraControllerProps = {
  scene: THREE.Object3D | null;
};

export function CameraController({ scene }: CameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, gl } = useThree();
  const cameraView = useWorkoutAnatomyStore((state) => state.cameraView);
  const selectedMuscleId = useWorkoutAnatomyStore((state) => state.selectedMuscleId);
  const isolatedMuscleId = useWorkoutAnatomyStore((state) => state.isolatedMuscleId);

  useEffect(() => {
    const controls = new OrbitControlsImpl(camera, gl.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.2;
    controls.maxDistance = 9;
    controls.target.set(0, 0.2, 0);
    controlsRef.current = controls;

    return () => {
      controls.dispose();
      controlsRef.current = null;
    };
  }, [camera, gl]);

  useEffect(() => {
    const focusMuscleId = isolatedMuscleId ?? selectedMuscleId;
    const target = getFocusTarget(scene, focusMuscleId);
    const distance = getFocusDistance(scene, focusMuscleId);
    const position = getCameraPosition(cameraView, target, distance);

    camera.position.copy(position);
    camera.lookAt(target);
    camera.updateProjectionMatrix();

    if (controlsRef.current) {
      controlsRef.current.target.copy(target);
      controlsRef.current.update();
    }
  }, [camera, cameraView, isolatedMuscleId, scene, selectedMuscleId]);

  useFrame(() => {
    controlsRef.current?.update();
  });

  return null;
}