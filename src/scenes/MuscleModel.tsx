import { useCallback, useState } from "react";
import * as THREE from "three";
import { ThreeEvent } from "@react-three/fiber";
import { useWorkoutAnatomyStore } from "../store/workoutAnatomyStore";
import { getModelMeshNames, resolveMuscleFromObject } from "../utils/meshMapping";
import { LabelOverlay } from "../components/LabelOverlay";
import { DevelopmentMuscleModel } from "./DevelopmentMuscleModel";
import { FriendlyFace } from "./FriendlyFace";
import { ModelLoader } from "./ModelLoader";
import { MuscleHighlighter } from "./MuscleHighlighter";

type MuscleModelProps = {
  onSceneReady: (scene: THREE.Object3D | null) => void;
};

export function MuscleModel({ onSceneReady }: MuscleModelProps) {
  const [scene, setScene] = useState<THREE.Object3D | null>(null);
  const [useDevelopmentModel, setUseDevelopmentModel] = useState(false);
  const setSelectedMuscleId = useWorkoutAnatomyStore((state) => state.setSelectedMuscleId);
  const setMeshNames = useWorkoutAnatomyStore((state) => state.setMeshNames);
  const setModelStatus = useWorkoutAnatomyStore((state) => state.setModelStatus);

  const handleLoadStart = useCallback(() => {
    setUseDevelopmentModel(false);
    setModelStatus("loading");
  }, [setModelStatus]);

  const handleModelReady = useCallback(
    (loadedScene: THREE.Object3D, meshNames: string[]) => {
      setUseDevelopmentModel(false);
      setScene(loadedScene);
      onSceneReady(loadedScene);
      setMeshNames(meshNames);
      setModelStatus("ready");
    },
    [onSceneReady, setMeshNames, setModelStatus],
  );

  const handleMissing = useCallback(
    (message: string) => {
      setScene(null);
      onSceneReady(null);
      setMeshNames([]);
      setUseDevelopmentModel(true);
      setModelStatus("missing", `${message} 現在は開発用の仮3D筋肉モデルを表示しています。`);
    },
    [onSceneReady, setMeshNames, setModelStatus],
  );

  const handleDevelopmentSceneReady = useCallback(
    (developmentScene: THREE.Object3D | null) => {
      if (!developmentScene) {
        if (useDevelopmentModel) {
          setScene(null);
          onSceneReady(null);
          setMeshNames([]);
        }
        return;
      }

      setScene(developmentScene);
      onSceneReady(developmentScene);
      setMeshNames(getModelMeshNames(developmentScene));
    },
    [onSceneReady, setMeshNames, useDevelopmentModel],
  );

  const handlePointerDown = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      const muscle = resolveMuscleFromObject(event.object);
      if (muscle) {
        setSelectedMuscleId(muscle.id);
      }
    },
    [setSelectedMuscleId],
  );

  return (
    <>
      <ModelLoader path="/models/anatomy/muscles.glb" onLoadStart={handleLoadStart} onModelReady={handleModelReady} onMissing={handleMissing} />
      {useDevelopmentModel ? (
        <group onPointerDown={handlePointerDown}>
          <FriendlyFace />
          <DevelopmentMuscleModel onSceneReady={handleDevelopmentSceneReady} />
          {scene ? <MuscleHighlighter scene={scene} /> : null}
          {scene ? <LabelOverlay scene={scene} /> : null}
        </group>
      ) : null}
      {!useDevelopmentModel && scene ? (
        <group onPointerDown={handlePointerDown}>
          <FriendlyFace />
          <primitive object={scene} />
          <MuscleHighlighter scene={scene} />
          <LabelOverlay scene={scene} />
        </group>
      ) : null}
    </>
  );
}