import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

function upgradeToPhysicalMaterial(mat: THREE.Material, maxAnisotropy: number) {
  const map = mat && 'map' in mat ? ((mat as THREE.MeshBasicMaterial).map ?? null) : null;

  if (map) {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = maxAnisotropy;
    map.generateMipmaps = true;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.magFilter = THREE.LinearFilter;
    map.needsUpdate = true;
  }

  const physicalMat = new THREE.MeshPhysicalMaterial({
    map,
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.18,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
    envMapIntensity: 0.55,
    flatShading: false,
    side: THREE.FrontSide,
  });

  mat?.dispose();
  return physicalMat;
}

export function disposeHeroModel(root: THREE.Object3D | null) {
  if (!root) return;

  root.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry?.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((mat) => {
        if (mat && 'map' in mat) {
          (mat as THREE.MeshBasicMaterial).map?.dispose();
        }
        mat?.dispose();
      });
    }
  });
}

export function loadHeroModel(params: {
  modelPath: string;
  maxAnisotropy: number;
  pivot: THREE.Group;
  crownTipLocal: THREE.Vector3;
  surfacePoints: THREE.Vector3[];
  isDisposed: () => boolean;
  onLoaded: (root: THREE.Object3D) => void;
}) {
  const { modelPath, maxAnisotropy, pivot, crownTipLocal, surfacePoints, isDisposed, onLoaded } =
    params;
  const loader = new GLTFLoader();

  loader.load(
    modelPath,
    (gltf) => {
      const root = gltf.scene;
      if (isDisposed()) {
        disposeHeroModel(root);
        return;
      }

      root.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const geometry = child.geometry as THREE.BufferGeometry;
          if (!geometry.attributes.normal) {
            geometry.computeVertexNormals();
          }

          const existing = Array.isArray(child.material) ? child.material : [child.material];
          const upgraded = existing.map((mat) => upgradeToPhysicalMaterial(mat, maxAnisotropy));
          child.material = Array.isArray(child.material) ? upgraded : upgraded[0];
        }
      });

      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const scale = 5.6 / (Math.max(size.x, size.y, size.z) || 1);

      root.scale.setScalar(scale);
      root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
      root.updateMatrixWorld(true);

      // Lock onto exact center crown spearhead apex (X=0, Y=7.625, Z=0.45 in model space)
      crownTipLocal.set(0, (7.625 - center.y) * scale, (0.45 - center.z) * scale);

      // Cache evenly sampled surface vertices in pivot space so arcs cling to the emblem
      surfacePoints.length = 0;
      const tempVec = new THREE.Vector3();
      root.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const posAttr = child.geometry.attributes.position as THREE.BufferAttribute | undefined;
          if (!posAttr) return;
          const stride = Math.max(1, Math.floor(posAttr.count / 1200));
          for (let i = 0; i < posAttr.count; i += stride) {
            tempVec.fromBufferAttribute(posAttr, i).applyMatrix4(child.matrixWorld);
            surfacePoints.push(tempVec.clone());
          }
        }
      });

      pivot.add(root);
      pivot.rotation.y = Math.PI * 0.42;
      pivot.rotation.x = 0.08;
      onLoaded(root);
    },
    undefined,
    (error) => {
      console.error('Failed to load hero 3D model:', error);
    },
  );
}
