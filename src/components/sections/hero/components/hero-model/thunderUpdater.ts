import type * as THREE from 'three';
import { disposeBolt, type ActiveBolt, type ThunderLights } from './lightningChannels';

function computeBoltEnvelope(p: number, hasRestrike: boolean): number {
  if (!hasRestrike) {
    return Math.pow(1 - p, 1.45);
  }
  if (p < 0.16) return 1.0;
  if (p < 0.28) return 0.25;
  if (p < 0.46) return 0.98;
  return Math.pow(1 - (p - 0.46) / 0.54, 1.5);
}

export function updateActiveBolts(activeBolts: ActiveBolt[], delta: number) {
  for (let i = activeBolts.length - 1; i >= 0; i--) {
    const bolt = activeBolts[i];
    bolt.age += delta;

    const activeAge = bolt.age - (bolt.delay ?? 0);
    if (activeAge < 0) {
      bolt.meshes.forEach((mesh) => {
        mesh.visible = false;
      });
      continue;
    }

    const p = activeAge / bolt.lifetime;
    if (p >= 1) {
      disposeBolt(bolt);
      activeBolts.splice(i, 1);
      continue;
    }

    const revealRatio =
      bolt.revealDuration && bolt.revealDuration > 0
        ? Math.min(1, activeAge / bolt.revealDuration)
        : 1;

    bolt.meshes.forEach((mesh) => {
      mesh.visible = true;
      const indexAttr = mesh.geometry.getIndex();
      if (indexAttr) {
        const visibleCount = Math.floor((indexAttr.count * revealRatio) / 3) * 3;
        mesh.geometry.setDrawRange(0, Math.max(3, visibleCount));
      }
    });

    const envelope = computeBoltEnvelope(p, bolt.hasRestrike);
    const microFlicker = p < 0.5 ? 0.8 + Math.random() * 0.2 : 1;
    const coreOpacity = Math.max(0, envelope * (1 - p * 0.45)) * microFlicker;
    const innerOpacity = 0.96 * envelope * microFlicker;
    const outerOpacity = 0.58 * Math.pow(1 - p, 1.15) * microFlicker;

    bolt.coreMaterials.forEach((mat) => {
      mat.opacity = coreOpacity;
    });
    bolt.innerGlowMaterials.forEach((mat) => {
      mat.opacity = innerOpacity;
    });
    bolt.outerGlowMaterials.forEach((mat) => {
      mat.opacity = outerOpacity;
    });
  }
}

function decayFlashLight(
  light: THREE.PointLight,
  flash: number,
  delta: number,
  decayRate: number,
  multiplier: number,
  flickerBase: number,
): number {
  if (flash > 0.002) {
    const nextFlash = flash * Math.exp(-delta * decayRate);
    light.intensity = nextFlash * multiplier * (flickerBase + Math.random() * (1 - flickerBase));
    return nextFlash;
  }
  light.intensity = 0;
  return 0;
}

export function updateThunderLights(lights: ThunderLights, delta: number) {
  lights.flashA = decayFlashLight(lights.lightA, lights.flashA, delta, 15, 28, 0.82);
  lights.flashB = decayFlashLight(lights.lightB, lights.flashB, delta, 17, 20, 0.8);
  lights.dropFlash = decayFlashLight(lights.dropLight, lights.dropFlash, delta, 7.5, 44, 0.82);
}
