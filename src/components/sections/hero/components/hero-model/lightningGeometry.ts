import * as THREE from 'three';

const UP_AXIS = new THREE.Vector3(0, 1, 0);
const ALT_UP_AXIS = new THREE.Vector3(1, 0, 0);

/**
 * Recursive fractal midpoint displacement produces multi-scale jagged lightning
 * instead of uniform zigzags or smooth spline curves.
 */
export function buildFractalLightningPoints(
  start: THREE.Vector3,
  end: THREE.Vector3,
  depth: number,
  initialSpread: number,
  surfaceOffset: number,
): THREE.Vector3[] {
  let pts: THREE.Vector3[] = [start.clone(), end.clone()];
  const dir = new THREE.Vector3().subVectors(end, start).normalize();
  const refAxis = Math.abs(dir.y) > 0.85 ? ALT_UP_AXIS : UP_AXIS;
  const perpA = new THREE.Vector3().crossVectors(dir, refAxis).normalize();
  const perpB = new THREE.Vector3().crossVectors(dir, perpA).normalize();

  let spread = initialSpread;
  for (let level = 0; level < depth; level++) {
    const next: THREE.Vector3[] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.35 + Math.random() * 0.65) * spread;
      mid.addScaledVector(perpA, Math.cos(angle) * mag);
      mid.addScaledVector(perpB, Math.sin(angle) * mag * 0.75);
      next.push(mid, b);
    }
    pts = next;
    spread *= 0.54;
  }

  // Lift outward along Z so the bolt hugs the 3D emblem surface cleanly
  const total = pts.length - 1;
  for (let i = 0; i <= total; i++) {
    const arch = Math.sin((i / total) * Math.PI);
    const zSign = pts[i].z >= 0 ? 1 : -1;
    pts[i].z += zSign * surfaceOffset * (0.45 + 0.55 * arch);
  }

  return pts;
}

/**
 * Builds a tapered polygonal tube along a sharp polyline so lightning bolts
 * taper from a thick hot trunk to razor-thin tips.
 */
export function buildTaperedBoltGeometry(
  points: THREE.Vector3[],
  radiusStart: number,
  radiusEnd: number,
  radialSegments = 5,
): THREE.BufferGeometry {
  const ringCount = points.length;
  const positions: number[] = [];
  const indices: number[] = [];

  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();

  for (let i = 0; i < ringCount; i++) {
    const t = ringCount > 1 ? i / (ringCount - 1) : 0;
    const jitterWidth = 0.85 + Math.sin(i * 3.7) * 0.15;
    const r = THREE.MathUtils.lerp(radiusStart, radiusEnd, t) * jitterWidth;

    if (i === 0) {
      tangent.subVectors(points[1], points[0]);
    } else if (i === ringCount - 1) {
      tangent.subVectors(points[i], points[i - 1]);
    } else {
      tangent.subVectors(points[i + 1], points[i - 1]);
    }

    if (tangent.lengthSq() < 1e-8) {
      tangent.set(0, 1, 0);
    } else {
      tangent.normalize();
    }

    const ref = Math.abs(tangent.dot(UP_AXIS)) > 0.9 ? ALT_UP_AXIS : UP_AXIS;
    normal.crossVectors(tangent, ref).normalize();
    binormal.crossVectors(tangent, normal).normalize();

    const p = points[i];
    for (let s = 0; s < radialSegments; s++) {
      const theta = (s / radialSegments) * Math.PI * 2;
      const cosT = Math.cos(theta) * r;
      const sinT = Math.sin(theta) * r;
      positions.push(
        p.x + normal.x * cosT + binormal.x * sinT,
        p.y + normal.y * cosT + binormal.y * sinT,
        p.z + normal.z * cosT + binormal.z * sinT,
      );
    }
  }

  for (let i = 0; i < ringCount - 1; i++) {
    const rowA = i * radialSegments;
    const rowB = (i + 1) * radialSegments;
    for (let s = 0; s < radialSegments; s++) {
      const nextS = (s + 1) % radialSegments;
      const a = rowA + s;
      const b = rowA + nextS;
      const c = rowB + s;
      const d = rowB + nextS;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  return geometry;
}
