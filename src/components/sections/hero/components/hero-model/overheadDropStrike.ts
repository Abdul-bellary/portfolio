import * as THREE from 'three';
import {
  addPlasmaChannel,
  createBoltBundle,
  pickNearbySurfacePoint,
  type ThunderContext,
} from './lightningChannels';
import { buildFractalLightningPoints } from './lightningGeometry';

export function spawnOverheadDropStrike(ctx: ThunderContext) {
  const {
    camera,
    pivot,
    thunderGroup,
    overheadThunderGroup,
    crownTipLocal,
    surfacePoints,
    activeBolts,
    lights,
    getCameraZ,
  } = ctx;

  pivot.updateMatrixWorld(true);
  const targetWorld = crownTipLocal.clone().applyMatrix4(pivot.matrixWorld);
  const halfVisibleHeight =
    Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
  const skyOrigin = new THREE.Vector3(
    targetWorld.x + (Math.random() - 0.5) * 0.35,
    camera.position.y + halfVisibleHeight + 1.2,
    targetWorld.z + 0.25,
  );

  const cameraZ = getCameraZ();
  const skyBundle = createBoltBundle();
  const mainPoints = buildFractalLightningPoints(skyOrigin, targetWorld, 5, 0.48, 0.03);
  addPlasmaChannel(skyBundle, mainPoints, 0.042, 0.026, cameraZ, overheadThunderGroup);

  const twinOrigin = skyOrigin
    .clone()
    .add(new THREE.Vector3((Math.random() - 0.5) * 0.25, 0, 0.04));
  const twinPoints = buildFractalLightningPoints(twinOrigin, targetWorld, 4, 0.36, 0.04);
  addPlasmaChannel(skyBundle, twinPoints, 0.018, 0.012, cameraZ, overheadThunderGroup);

  for (let f = 0; f < 4; f++) {
    const splitIdx =
      Math.floor(mainPoints.length * (0.22 + f * 0.16)) + Math.floor(Math.random() * 2);
    const branchStart = mainPoints[Math.min(splitIdx, mainPoints.length - 3)].clone();
    const side = f % 2 === 0 ? -1 : 1;
    const branchEnd = branchStart
      .clone()
      .add(
        new THREE.Vector3(
          side * (0.9 + Math.random()),
          -(0.8 + Math.random() * 0.9),
          (Math.random() - 0.5) * 0.4,
        ),
      );
    const branchPoints = buildFractalLightningPoints(branchStart, branchEnd, 3, 0.24, 0.02);
    addPlasmaChannel(skyBundle, branchPoints, 0.015, 0.003, cameraZ, overheadThunderGroup);
  }

  activeBolts.push({
    ...skyBundle,
    age: 0,
    lifetime: 0.62,
    hasRestrike: true,
    revealDuration: 0.075,
  });

  // Full-logo engulfment surge triggers as the sky bolt reaches the crown
  if (surfacePoints.length >= 10) {
    const engulfBundle = createBoltBundle();

    for (let s = 0; s < 5; s++) {
      const shockEnd = pickNearbySurfacePoint(surfacePoints, crownTipLocal, 1.2, 3.2);
      const shockPoints = buildFractalLightningPoints(crownTipLocal, shockEnd, 4, 0.28, 0.14);
      addPlasmaChannel(engulfBundle, shockPoints, 0.024, 0.008, cameraZ, thunderGroup);

      const lowerEnd = pickNearbySurfacePoint(surfacePoints, shockEnd, 1.1, 2.8);
      const lowerPoints = buildFractalLightningPoints(shockEnd, lowerEnd, 3, 0.22, 0.13);
      addPlasmaChannel(engulfBundle, lowerPoints, 0.017, 0.005, cameraZ, thunderGroup);
    }

    for (let w = 0; w < 4; w++) {
      const webStart = surfacePoints[Math.floor(Math.random() * surfacePoints.length)].clone();
      const webEnd = pickNearbySurfacePoint(surfacePoints, webStart, 1.3, 3.0);
      const webPoints = buildFractalLightningPoints(webStart, webEnd, 3, 0.24, 0.13);
      addPlasmaChannel(engulfBundle, webPoints, 0.016, 0.005, cameraZ, thunderGroup);
    }

    activeBolts.push({
      ...engulfBundle,
      age: 0,
      lifetime: 0.72,
      hasRestrike: true,
      delay: 0.065,
      revealDuration: 0.09,
    });
  }

  lights.dropLight.position.copy(targetWorld).add(new THREE.Vector3(0, 0.3, 1.2));
  lights.dropFlash = 1.0;
  lights.lightA.position.set(-1.3, -0.4, 0.65);
  lights.lightB.position.set(1.3, -0.4, 0.65);
  lights.flashA = 1.0;
  lights.flashB = 1.0;
}
