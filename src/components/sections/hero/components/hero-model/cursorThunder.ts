import type * as THREE from 'three';
import {
  addPlasmaChannel,
  createBoltBundle,
  pickNearbySurfacePoint,
  type ThunderContext,
} from './lightningChannels';
import { buildFractalLightningPoints } from './lightningGeometry';

export function spawnCursorModelThunder(ctx: ThunderContext, anchorLocal: THREE.Vector3) {
  const { surfacePoints, thunderGroup, activeBolts, lights, getCameraZ } = ctx;
  if (surfacePoints.length < 10 || activeBolts.length > 10) return;

  const bundle = createBoltBundle();
  const cameraZ = getCameraZ();
  const arcCount = Math.random() < 0.55 ? 2 : 1;

  for (let a = 0; a < arcCount; a++) {
    const start =
      a === 0
        ? anchorLocal.clone()
        : pickNearbySurfacePoint(surfacePoints, anchorLocal, 0.12, 0.55);
    const end = pickNearbySurfacePoint(surfacePoints, start, 0.45, 1.35);
    const pts = buildFractalLightningPoints(
      start,
      end,
      3,
      Math.min(0.24, start.distanceTo(end) * 0.22),
      0.1,
    );
    addPlasmaChannel(bundle, pts, 0.012, 0.004, cameraZ, thunderGroup);

    if (a === 0 && pts.length > 4) {
      const splitIdx = 2 + Math.floor(Math.random() * (pts.length - 4));
      const forkStart = pts[splitIdx].clone();
      const forkEnd = pickNearbySurfacePoint(surfacePoints, forkStart, 0.25, 0.65);
      const forkPts = buildFractalLightningPoints(forkStart, forkEnd, 2, 0.1, 0.08);
      addPlasmaChannel(bundle, forkPts, 0.008, 0.002, cameraZ, thunderGroup);
    }
  }

  const lightPos = anchorLocal.clone();
  lightPos.z += lightPos.z >= 0 ? 0.35 : -0.35;
  lights.lightA.position.copy(lightPos);
  lights.flashA = Math.min(1, Math.max(lights.flashA, 0.58));

  activeBolts.push({ ...bundle, age: 0, lifetime: 0.19, hasRestrike: false });
}
