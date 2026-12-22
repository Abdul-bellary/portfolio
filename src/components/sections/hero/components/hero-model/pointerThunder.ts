import * as THREE from 'three';

export function attachModelPointerThunder(params: {
  container: HTMLDivElement;
  camera: THREE.PerspectiveCamera;
  pivot: THREE.Group;
  surfacePoints: THREE.Vector3[];
  reducedMotionQuery: MediaQueryList;
  isDisposed: () => boolean;
  onStrike: (anchorLocal: THREE.Vector3) => void;
}) {
  const { container, camera, pivot, surfacePoints, reducedMotionQuery, isDisposed, onStrike } =
    params;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const invPivotMatrix = new THREE.Matrix4();
  const localRay = new THREE.Ray();
  let lastCursorStrikeTime = 0;
  let lastPointerX = -9999;
  let lastPointerY = -9999;

  const trigger = (e: PointerEvent, isTap: boolean) => {
    if (isDisposed() || reducedMotionQuery.matches || surfacePoints.length < 10) return;

    const targetEl = e.target instanceof Element ? e.target : null;
    if (targetEl?.closest('[role="dialog"]')) return;
    if (isTap && targetEl?.closest('a, button')) return;

    if (!isTap && Math.hypot(e.clientX - lastPointerX, e.clientY - lastPointerY) < 4) return;

    const now = performance.now();
    if (now - lastCursorStrikeTime < (isTap ? 85 : 110)) return;

    const rect = container.getBoundingClientRect();
    if (
      rect.width <= 0 ||
      rect.height <= 0 ||
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      return;
    }

    pointerNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );

    raycaster.setFromCamera(pointerNdc, camera);
    pivot.updateMatrixWorld(true);
    invPivotMatrix.copy(pivot.matrixWorld).invert();
    localRay.copy(raycaster.ray).applyMatrix4(invPivotMatrix);

    const hitRadius = e.pointerType === 'touch' ? 0.95 : isTap ? 0.78 : 0.65;
    let nearestPt: THREE.Vector3 | null = null;
    let nearestDistSq = hitRadius * hitRadius;
    const sampleStep = Math.max(1, Math.floor(surfacePoints.length / 260));

    for (let i = 0; i < surfacePoints.length; i += sampleStep) {
      const pt = surfacePoints[i];
      const dSq = localRay.distanceSqToPoint(pt);
      if (dSq < nearestDistSq) {
        nearestDistSq = dSq;
        nearestPt = pt;
      }
    }

    if (nearestPt) {
      lastCursorStrikeTime = now;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      onStrike(nearestPt);
    }
  };

  const handlePointerMove = (e: PointerEvent) => trigger(e, false);
  const handlePointerDown = (e: PointerEvent) => trigger(e, true);

  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerdown', handlePointerDown, { passive: true });

  return () => {
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerdown', handlePointerDown);
  };
}
