import { useEffect } from "react";
import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getModelMeshNames, normalizeAnatomyScene } from "../utils/meshMapping";

type ModelLoaderProps = {
  path: string;
  onLoadStart: () => void;
  onModelReady: (scene: THREE.Object3D, meshNames: string[]) => void;
  onMissing: (message: string) => void;
};

const missingMessage = "人体3Dモデルを読み込めませんでした。public/models/anatomy/muscles.glb と public/draco/ を確認してください。";
function resolvePublicPath(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

export function ModelLoader({ path, onLoadStart, onModelReady, onMissing }: ModelLoaderProps) {
  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(resolvePublicPath("draco/"));
    loader.setDRACOLoader(dracoLoader);

    onLoadStart();
    loader.load(
      resolvePublicPath(path),
      (gltf) => {
        if (cancelled) {
          return;
        }

        const scene = normalizeAnatomyScene(gltf.scene);
        const meshNames = getModelMeshNames(scene);
        onModelReady(scene, meshNames);
      },
      undefined,
      () => {
        if (!cancelled) {
          onMissing(missingMessage);
        }
      },
    );

    return () => {
      cancelled = true;
      dracoLoader.dispose();
    };
  }, [onLoadStart, onMissing, onModelReady, path]);

  return null;
}