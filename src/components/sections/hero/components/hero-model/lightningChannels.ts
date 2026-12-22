import * as THREE from 'three';
import { buildTaperedBoltGeometry } from './lightningGeometry';

export interface BoltBundle {
  meshes: THREE.Mesh[];
  coreMaterials: THREE.MeshBasicMaterial[];
  innerGlowMaterials: THREE.MeshBasicMaterial[];
  outerGlowMaterials: THREE.MeshBasicMaterial[];
}

export interface ActiveBolt extends BoltBundle {
  age: number;
  lifetime: number;
  hasRestrike: boolean;
  revealDuration?: number;
  delay?: number;
}

export interface ThunderLights {
  lightA: THREE.PointLight;
  lightB: THREE.PointLight;
  dropLight: THREE.PointLight;
  flashA: number;
  flashB: number;
  dropFlash: number;
}

export interface ThunderContext {
  camera: THREE.PerspectiveCamera;
  pivot: THREE.Group;
  thunderGroup: THREE.Group;
  overheadThunderGroup: THREE.Group;
  crownTipLocal: THREE.Vector3;
  surfacePoints: THREE.Vector3[];
  activeBolts: ActiveBolt[];
  lights: ThunderLights;
  getCameraZ: () => number;
}

export function createBoltBundle(): BoltBundle {
  return { meshes: [], coreMaterials: [], innerGlowMaterials: [], outerGlowMaterials: [] };
}

const PLASMA_LAYER_SPECS = [
  { startScale: 1, endScale: 1, segments: 4, color: 0xe6f3fc, opacity: 1, key: 'coreMaterials' },
  {
    startScale: 2.5,
    endScale: 2.3,
    segments: 5,
    color: 0x104f81,
    opacity: 0.95,
    key: 'innerGlowMaterials',
  },
  {
    startScale: 5.6,
    endScale: 4.8,
    segments: 5,
    color: 0x104f81,
    opacity: 0.55,
    key: 'outerGlowMaterials',
  },
] as const;

export function addPlasmaChannel(
  bundle: BoltBundle,
  points: THREE.Vector3[],
  coreStart: number,
  coreEnd: number,
  cameraZ: number,
  targetGroup: THREE.Group,
) {
  const scale = cameraZ > 19 ? 1.18 : 1;
  const sStart = coreStart * scale;
  const sEnd = coreEnd * scale;

  for (const spec of PLASMA_LAYER_SPECS) {
    const geo = buildTaperedBoltGeometry(
      points,
      sStart * spec.startScale,
      sEnd * spec.endScale,
      spec.segments,
    );
    const mat = new THREE.MeshBasicMaterial({
      color: spec.color,
      transparent: true,
      opacity: spec.opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    targetGroup.add(mesh);
    bundle.meshes.push(mesh);
    bundle[spec.key].push(mat);
  }
}

export function pickNearbySurfacePoint(
  surfacePoints: THREE.Vector3[],
  origin: THREE.Vector3,
  minDist: number,
  maxDist: number,
): THREE.Vector3 {
  let best: THREE.Vector3 | null = null;
  let bestScore = Infinity;

  for (let attempt = 0; attempt < 32; attempt++) {
    const candidate = surfacePoints[Math.floor(Math.random() * surfacePoints.length)];
    const d = origin.distanceTo(candidate);
    if (d >= minDist && d <= maxDist) {
      return candidate.clone();
    }
    const score = Math.abs(d - (minDist + maxDist) * 0.5);
    if (score < bestScore && d > 0.15) {
      bestScore = score;
      best = candidate;
    }
  }

  return best ? best.clone() : origin.clone().add(new THREE.Vector3(0.45, 0.45, 0.1));
}

export function disposeBolt(bolt: ActiveBolt) {
  bolt.meshes.forEach((mesh) => {
    mesh.parent?.remove(mesh);
    mesh.geometry.dispose();
  });
  bolt.coreMaterials.forEach((mat) => mat.dispose());
  bolt.innerGlowMaterials.forEach((mat) => mat.dispose());
  bolt.outerGlowMaterials.forEach((mat) => mat.dispose());
}
