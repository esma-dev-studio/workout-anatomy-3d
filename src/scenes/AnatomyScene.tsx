import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";
import { CameraController } from "./CameraController";
import { MuscleModel } from "./MuscleModel";

export function AnatomyScene() {
  const [scene, setScene] = useState<THREE.Object3D | null>(null);
  const modelStatus = useWorkoutAnatomyStore((state) => state.modelStatus);
  const modelError = useWorkoutAnatomyStore((state) => state.modelError);

  return (
    <div className="anatomy-scene">
      <Canvas
        camera={{ position: [0, 0.6, 5.8], fov: 38, near: 0.01, far: 100 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        shadows
      >
        <color attach="background" args={["#090b0f"]} />
        <fog attach="fog" args={["#090b0f", 6, 13]} />
        <ambientLight intensity={0.58} />
        <directionalLight position={[3, 5, 4]} intensity={1.65} castShadow />
        <directionalLight position={[-4, 2, -3]} intensity={0.56} color="#8fd3ff" />
        <pointLight position={[0, 1.5, 3]} intensity={1.1} color="#ffb199" />
        <gridHelper args={[5.2, 16, "#30343b", "#16191f"]} position={[0, -1.86, 0]} />
        <MuscleModel onSceneReady={setScene} />
        <CameraController scene={scene} />
      </Canvas>

      {modelStatus === "loading" ? <div className="scene-message scene-message--loading">3Dモデルを読み込み中...</div> : null}
      {modelError ? (
        <div className={`scene-message ${modelStatus === "missing" ? "scene-message--fallback" : "scene-message--error"}`}>
          <strong>{modelError}</strong>
          <span>実モデルを配置すると、この仮モデルではなくGLB内のメッシュ名を読み取り、種目データに基づいてハイライトします。</span>
        </div>
      ) : null}
    </div>
  );
}
