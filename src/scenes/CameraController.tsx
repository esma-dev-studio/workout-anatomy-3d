// ============================================================================
// カメラ制御 — OrbitControls + プリセット/フォーカス/リセットの補間移動
// ============================================================================
import { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useWorkoutStore } from '../store/workoutAnatomyStore';
import { presetView, focusView, DEFAULT_VIEW, MODEL_CENTER } from '../utils/cameraFocus';

type Vec3 = [number, number, number];

export function CameraController() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);
  const camera = useThree((s) => s.camera);
  const cameraCommand = useWorkoutStore((s) => s.cameraCommand);

  const goalPos = useRef(new THREE.Vector3(...DEFAULT_VIEW.position));
  const goalTarget = useRef(new THREE.Vector3(...DEFAULT_VIEW.target));
  const animating = useRef(false);

  useEffect(() => {
    if (!cameraCommand) return;
    const cmd = cameraCommand.cmd;
    const controls = controlsRef.current;
    const curPos: Vec3 = [camera.position.x, camera.position.y, camera.position.z];

    let view: { position: Vec3; target: Vec3 };
    switch (cmd.type) {
      case 'preset':
        view = presetView(cmd.view);
        break;
      case 'reset':
        view = DEFAULT_VIEW;
        break;
      case 'focus':
        view = focusView(cmd.target, curPos);
        break;
      default:
        return;
    }
    goalPos.current.set(...view.position);
    goalTarget.current.set(...view.target);
    animating.current = true;
    if (controls) controls.enabled = true;
  }, [cameraCommand, camera]);

  useFrame(() => {
    if (!animating.current) return;
    const controls = controlsRef.current;
    if (!controls) return;
    camera.position.lerp(goalPos.current, 0.16);
    controls.target.lerp(goalTarget.current, 0.16);
    controls.update();
    if (
      camera.position.distanceTo(goalPos.current) < 0.008 &&
      controls.target.distanceTo(goalTarget.current) < 0.008
    ) {
      camera.position.copy(goalPos.current);
      controls.target.copy(goalTarget.current);
      controls.update();
      animating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={0.5}
      maxDistance={8}
      target={MODEL_CENTER}
    />
  );
}
