'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { portfolioAudioBus } from '@/lib/audioBus';
import { spawnCursorModelThunder } from './hero-model/cursorThunder';
import { disposeBolt, type ActiveBolt, type ThunderContext } from './hero-model/lightningChannels';
import { disposeHeroModel, loadHeroModel } from './hero-model/modelLoader';
import { spawnOverheadDropStrike } from './hero-model/overheadDropStrike';
import { attachModelPointerThunder } from './hero-model/pointerThunder';
import { createHeroScene } from './hero-model/sceneSetup';
import { spawnSurfaceThunder } from './hero-model/surfaceThunder';
import { updateActiveBolts, updateThunderLights } from './hero-model/thunderUpdater';

interface HeroModelProps {
  modelPath?: string;
  className?: string;
}

export default function HeroModel({
  modelPath = '/assets/sections/hero/roman2.glb',
  className = '',
}: HeroModelProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let animationFrameId = 0;
    let isDisposed = false;
    let loadedRoot: THREE.Object3D | null = null;
    let ambientCrackleCooldown = 0;

    const heroScene = createHeroScene(container);
    const surfacePoints: THREE.Vector3[] = [];
    const crownTipLocal = new THREE.Vector3(0, 2.56, 0.08);
    const activeBolts: ActiveBolt[] = [];

    const thunderCtx: ThunderContext = {
      camera: heroScene.camera,
      pivot: heroScene.pivot,
      thunderGroup: heroScene.thunderGroup,
      overheadThunderGroup: heroScene.overheadThunderGroup,
      crownTipLocal,
      surfacePoints,
      activeBolts,
      lights: heroScene.lights,
      getCameraZ: heroScene.getCameraZ,
    };

    loadHeroModel({
      modelPath,
      maxAnisotropy: heroScene.renderer.capabilities.getMaxAnisotropy(),
      pivot: heroScene.pivot,
      crownTipLocal,
      surfacePoints,
      isDisposed: () => isDisposed,
      onLoaded: (root) => {
        loadedRoot = root;
      },
    });

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clock = new THREE.Clock();

    const detachPointer = attachModelPointerThunder({
      container,
      camera: heroScene.camera,
      pivot: heroScene.pivot,
      surfacePoints,
      reducedMotionQuery,
      isDisposed: () => isDisposed,
      onStrike: (anchorLocal) => spawnCursorModelThunder(thunderCtx, anchorLocal),
    });

    const animate = () => {
      if (isDisposed) return;
      animationFrameId = window.requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);

      if (!reducedMotionQuery.matches) {
        heroScene.pivot.rotation.y += delta * 0.28;

        const beatSample = portfolioAudioBus.sampleBeat(performance.now());
        if (beatSample.isDrop) {
          spawnOverheadDropStrike(thunderCtx);
          ambientCrackleCooldown = 0.45;
        } else if (beatSample.isBeat) {
          spawnSurfaceThunder(thunderCtx, beatSample.intensity, false);
          ambientCrackleCooldown = 0.32;
        } else if (beatSample.isPlaying && beatSample.energy > 0.24) {
          ambientCrackleCooldown -= delta;
          if (ambientCrackleCooldown <= 0 && activeBolts.length < 3) {
            spawnSurfaceThunder(thunderCtx, beatSample.energy * 0.75, true);
            ambientCrackleCooldown = 0.35 + Math.random() * 0.35;
          }
        }
      }

      updateActiveBolts(activeBolts, delta);
      updateThunderLights(heroScene.lights, delta);
      heroScene.renderer.render(heroScene.scene, heroScene.camera);
    };

    animate();

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      heroScene.applyViewportSize(entry.contentRect.width, entry.contentRect.height);
    });
    resizeObserver.observe(container);

    return () => {
      isDisposed = true;
      detachPointer();
      window.cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      disposeHeroModel(loadedRoot);
      activeBolts.forEach(disposeBolt);
      activeBolts.length = 0;
      heroScene.dispose();
    };
  }, [modelPath]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
