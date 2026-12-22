import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ThunderLights } from './lightningChannels';

const MODEL_WORLD_HEIGHT = 5.6;
const MODEL_WORLD_WIDTH = 4.24;
const CAMERA_FOV_DEG = 36;
const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV_DEG * 0.5));

function computeCameraFraming(width: number, height: number): { z: number; y: number } {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const aspect = Math.max(0.3, safeWidth / safeHeight);
  const isMobile = safeWidth < 640;
  const isTablet = safeWidth >= 640 && safeWidth < 1024;
  const isCompactHeight = safeHeight < 720;

  let targetHeightFrac = 0.567;
  let targetWidthFrac = 0.56;
  let verticalOffsetFrac = 0;

  if (isMobile) {
    targetHeightFrac = isCompactHeight ? 0.35 : 0.4;
    targetWidthFrac = 0.6;
    verticalOffsetFrac = 0.024;
  } else if (isTablet) {
    targetHeightFrac = isCompactHeight ? 0.43 : 0.45;
    targetWidthFrac = 0.54;
    verticalOffsetFrac = aspect < 1 ? 0.038 : 0.01;
  } else if (aspect < 1) {
    targetHeightFrac = 0.47;
    targetWidthFrac = 0.54;
    verticalOffsetFrac = 0.034;
  } else if (safeHeight < 740) {
    targetHeightFrac = 0.52;
    targetWidthFrac = 0.52;
  }

  const zForHeight = MODEL_WORLD_HEIGHT / (2 * TAN_HALF_FOV * targetHeightFrac);
  const zForWidth = MODEL_WORLD_WIDTH / (2 * TAN_HALF_FOV * aspect * targetWidthFrac);
  const z = Math.max(zForHeight, zForWidth);
  const visibleHeight = 2 * TAN_HALF_FOV * z;

  return { z, y: verticalOffsetFrac * visibleHeight };
}

export function createHeroScene(container: HTMLDivElement) {
  const scene = new THREE.Scene();
  const width = container.clientWidth || window.innerWidth || 400;
  const height = container.clientHeight || window.innerHeight || 400;
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, width / height, 0.1, 100);
  let currentCameraZ = 15.2;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    precision: 'highp',
  });

  const applyViewportSize = (nextWidth: number, nextHeight: number) => {
    const safeW = Math.max(1, Math.floor(nextWidth));
    const safeH = Math.max(1, Math.floor(nextHeight));
    const framing = computeCameraFraming(safeW, safeH);
    currentCameraZ = framing.z;

    camera.aspect = safeW / safeH;
    camera.position.set(0, framing.y, framing.z);
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, safeW < 768 ? 2 : 2.5));
    renderer.setSize(safeW, safeH);
  };

  applyViewportSize(width, height);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnvironment = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
  scene.environment = envRenderTarget.texture;
  roomEnvironment.dispose();
  pmremGenerator.dispose();

  const hemiLight = new THREE.HemisphereLight(0xf4f7ff, 0x2b303a, 0.95);
  hemiLight.position.set(0, 10, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff9f2, 1.5);
  keyLight.position.set(-7, 8, 7);
  scene.add(keyLight);

  const pivot = new THREE.Group();
  const thunderGroup = new THREE.Group();
  const overheadThunderGroup = new THREE.Group();
  pivot.add(thunderGroup);
  scene.add(pivot, overheadThunderGroup);

  const lightA = new THREE.PointLight(0x104f81, 0, 7.2, 1.8);
  const lightB = new THREE.PointLight(0x104f81, 0, 6.2, 1.8);
  const dropLight = new THREE.PointLight(0x1d6ba8, 0, 15, 1.5);
  pivot.add(lightA, lightB);
  scene.add(dropLight);

  const lights: ThunderLights = {
    lightA,
    lightB,
    dropLight,
    flashA: 0,
    flashB: 0,
    dropFlash: 0,
  };

  const dispose = () => {
    scene.environment = null;
    envRenderTarget.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return {
    scene,
    camera,
    renderer,
    pivot,
    thunderGroup,
    overheadThunderGroup,
    lights,
    applyViewportSize,
    getCameraZ: () => currentCameraZ,
    dispose,
  };
}
