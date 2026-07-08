// ============================================================================
// 3Dシーンのルート — Canvas・ライティング・環境・モデル・ラベル・カメラ
// ============================================================================
import { Canvas } from '@react-three/fiber';
import { Grid } from '@react-three/drei';
import { ModelLoader } from './ModelLoader';
import { CameraController } from './CameraController';
import { LabelOverlay } from '../components/LabelOverlay';
import { DEFAULT_VIEW } from '../utils/cameraFocus';
import { useWorkoutStore } from '../store/workoutAnatomyStore';

export function AnatomyScene() {
  const selectMuscle = useWorkoutStore((s) => s.selectMuscle);

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
      camera={{ position: DEFAULT_VIEW.position, fov: 42, near: 0.05, far: 100 }}
      onPointerMissed={() => selectMuscle(null)}
    >
      <Grid
        position={[0, -0.82, 0]}
        args={[14, 14]}
        cellSize={0.25}
        cellThickness={0.6}
        cellColor="#1b2a44"
        sectionSize={1}
        sectionThickness={1}
        sectionColor="#31507d"
        fadeDistance={9}
        fadeStrength={1.4}
        infiniteGrid
      />

      <hemisphereLight intensity={0.6} color="#ffffff" groundColor="#243150" />
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 5, 4]} intensity={1.15} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} color="#bcd3ff" />

      <ModelLoader />
      <LabelOverlay />
      <CameraController />
    </Canvas>
  );
}
