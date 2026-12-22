import * as THREE from 'three';
import {
  addPlasmaChannel,
  createBoltBundle,
  pickNearbySurfacePoint,
  type ThunderContext,
} from './lightningChannels';
import { buildFractalLightningPoints } from './lightningGeometry';

export function spawnSurfaceThunder(
  ctx: ThunderContext,
  intensity: number,
  isMicroCrackle = false,
) {
  const { surfacePoints, thunderGroup, activeBolts, lights, getCameraZ } = ctx;
  if (surfacePoints.length < 10) return;

  const bundle = createBoltBundle();
  const cameraZ = getCameraZ();
  const isCluster = isMicroCrackle || Math.random() < 0.4;
  const boltCount = isMicroCrackle
    ? 2
    : isCluster
      ? 3 + (intensity > 0.65 ? 1 : 0)
      : intensity > 0.72
        ? 3
        : 2;

  const primaryAnchor = surfacePoints[Math.floor(Math.random() * surfacePoints.length)].clone();
  const lightPosA = new THREE.Vector3();
  const lightPosB = new THREE.Vector3();

  for (let b = 0; b < boltCount; b++) {
    const start =
      b === 0
        ? primaryAnchor.clone()
        : isCluster
          ? pickNearbySurfacePoint(surfacePoints, primaryAnchor, 0.12, 0.65)
          : surfacePoints[Math.floor(Math.random() * surfacePoints.length)].clone();

    const end = isCluster
      ? pickNearbySurfacePoint(surfacePoints, start, 0.4, 1.15)
      : pickNearbySurfacePoint(surfacePoints, start, 1.25, 2.85);

    const dist = start.distanceTo(end);
    const depth = isCluster ? 3 : 4;
    const spread = Math.min(0.42, dist * (isCluster ? 0.24 : 0.2));
    const surfaceOffset = isCluster ? 0.08 : 0.13;
    const mainPoints = buildFractalLightningPoints(start, end, depth, spread, surfaceOffset);
    const coreThickness = isMicroCrackle
      ? 0.011
      : isCluster
        ? 0.014 + intensity * 0.005
        : 0.017 + intensity * 0.007;

    addPlasmaChannel(
      bundle,
      mainPoints,
      coreThickness,
      coreThickness * 0.35,
      cameraZ,
      thunderGroup,
    );

    if (b === 0) lightPosA.addVectors(start, end).multiplyScalar(0.5);
    else if (b === 1) lightPosB.addVectors(start, end).multiplyScalar(0.5);

    const forkCount = isMicroCrackle ? 1 : intensity > 0.55 ? 2 : 1;
    for (let f = 0; f < forkCount; f++) {
      const minIdx = Math.max(1, Math.floor(mainPoints.length * 0.2));
      const maxIdx = Math.max(minIdx + 1, Math.floor(mainPoints.length * 0.78));
      const splitIdx = minIdx + Math.floor(Math.random() * (maxIdx - minIdx));
      const forkStart = mainPoints[splitIdx].clone();
      const forkEnd = pickNearbySurfacePoint(surfacePoints, forkStart, 0.28, 0.95);
      const forkPoints = buildFractalLightningPoints(forkStart, forkEnd, 3, 0.14, 0.09);

      addPlasmaChannel(
        bundle,
        forkPoints,
        coreThickness * 0.62,
        coreThickness * 0.16,
        cameraZ,
        thunderGroup,
      );

      if (!isMicroCrackle && intensity > 0.5 && forkPoints.length > 4) {
        const twigStart = forkPoints[Math.floor(forkPoints.length * 0.5)].clone();
        const twigDir = new THREE.Vector3()
          .subVectors(forkEnd, forkStart)
          .normalize()
          .add(
            new THREE.Vector3(
              (Math.random() - 0.5) * 1.2,
              (Math.random() - 0.5) * 1.2,
              (Math.random() - 0.5) * 0.5,
            ),
          )
          .normalize();
        const twigEnd = twigStart.clone().addScaledVector(twigDir, 0.25 + Math.random() * 0.35);
        const twigPoints = buildFractalLightningPoints(twigStart, twigEnd, 2, 0.07, 0.07);
        addPlasmaChannel(
          bundle,
          twigPoints,
          coreThickness * 0.35,
          coreThickness * 0.08,
          cameraZ,
          thunderGroup,
        );
      }
    }
  }

  lightPosA.z += lightPosA.z >= 0 ? 0.35 : -0.35;
  lights.lightA.position.copy(lightPosA);
  lights.flashA = Math.min(
    1,
    Math.max(lights.flashA, isMicroCrackle ? 0.45 : 0.78 + intensity * 0.22),
  );

  if (boltCount > 1) {
    lightPosB.z += lightPosB.z >= 0 ? 0.35 : -0.35;
    lights.lightB.position.copy(lightPosB);
    lights.flashB = Math.min(1, Math.max(lights.flashB, 0.6 + intensity * 0.35));
  }

  activeBolts.push({
    ...bundle,
    age: 0,
    lifetime: isMicroCrackle ? 0.16 : 0.24 + intensity * 0.14,
    hasRestrike: !isMicroCrackle && Math.random() < 0.7,
  });
}
