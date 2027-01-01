import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const LAYERS = [
  { count: 40, size: 0.34, opacity: 0.48, colorKey: 'primary', seed: 11 },
  { count: 48, size: 0.22, opacity: 0.42, colorKey: 'secondary', seed: 29 },
  { count: 54, size: 0.14, opacity: 0.34, colorKey: 'primary', seed: 47 },
];

const FALLBACK_PALETTE = {
  primary: '#9a3a48',
  secondary: '#4a7a52',
};

function createRandom(seed) {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function readPalette(heroSection) {
  const target = heroSection || document.documentElement;
  const styles = window.getComputedStyle(target);
  return {
    primary: styles.getPropertyValue('--primary-color').trim() || FALLBACK_PALETTE.primary,
    secondary: styles.getPropertyValue('--secondary-color').trim() || FALLBACK_PALETTE.secondary,
  };
}

function createParticleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  if (!context) return null;

  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.28, 'rgba(255, 255, 255, 0.86)');
  gradient.addColorStop(0.58, 'rgba(255, 255, 255, 0.32)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function getThemeColors(palette, darkMode) {
  const primary = new THREE.Color(palette.primary);
  const secondary = new THREE.Color(palette.secondary);
  const white = new THREE.Color('#ffffff');
  const lift = darkMode ? 0.34 : 0.14;
  const lineLift = darkMode ? 0.28 : 0.12;

  return {
    primary: primary.clone().lerp(white, lift),
    secondary: secondary.clone().lerp(white, lift + 0.04),
    line: primary.clone().lerp(secondary, 0.45).lerp(white, lineLift),
    lineOpacity: darkMode ? 0.14 : 0.085,
    opacityScale: darkMode ? 1 : 0.86,
  };
}

const HeroScene = ({ darkMode = false }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const heroSection = canvas.closest('.hero-section');
    const container = canvas.parentElement;
    if (!heroSection || !container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    const group = new THREE.Group();
    scene.add(group);

    const texture = createParticleTexture();
    const palette = readPalette(heroSection);
    const themeColors = getThemeColors(palette, Boolean(heroSection.closest('.dark-mode')));
    const lineMaterial = new THREE.LineBasicMaterial({
      color: themeColors.line,
      transparent: true,
      opacity: themeColors.lineOpacity,
      depthWrite: false,
      depthTest: false,
    });

    let totalParticles = 0;
    LAYERS.forEach((layer) => { totalParticles += layer.count; });

    const basePositions = new Float32Array(totalParticles * 3);
    const phases = new Float32Array(totalParticles);
    const speeds = new Float32Array(totalParticles);
    const amplitudes = new Float32Array(totalParticles);
    const currentPositions = new Float32Array(totalParticles * 3);

    const layerEntries = [];
    let cursor = 0;

    LAYERS.forEach((layer) => {
      const random = createRandom(layer.seed);
      const localPositions = new Float32Array(layer.count * 3);
      const startIndex = cursor;

      for (let i = 0; i < layer.count; i += 1) {
        const index = startIndex + i;
        const offset = index * 3;
        // Right-biased density so the scene concentrates around the portrait.
        const bias = Math.pow(random(), 0.72);
        const x = -7.4 + bias * 16.2 + (random() - 0.5) * 0.9;
        const y = (random() - 0.5) * 9.4;
        const z = (random() - 0.5) * 6.4;

        basePositions[offset] = x;
        basePositions[offset + 1] = y;
        basePositions[offset + 2] = z;
        currentPositions[offset] = x;
        currentPositions[offset + 1] = y;
        currentPositions[offset + 2] = z;
        phases[index] = random() * Math.PI * 2;
        speeds[index] = 0.12 + random() * 0.26;
        amplitudes[index] = 0.12 + random() * 0.34;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(localPositions, 3));
      const material = new THREE.PointsMaterial({
        color: themeColors[layer.colorKey],
        map: texture,
        size: layer.size,
        sizeAttenuation: true,
        transparent: true,
        opacity: layer.opacity * themeColors.opacityScale,
        depthWrite: false,
        depthTest: false,
        alphaTest: 0.01,
      });
      const points = new THREE.Points(geometry, material);
      points.frustumCulled = false;
      points.renderOrder = 2;
      group.add(points);

      layerEntries.push({
        startIndex,
        count: layer.count,
        geometry,
        material,
        baseOpacity: layer.opacity,
        colorKey: layer.colorKey,
      });
      cursor += layer.count;
    });

    // Precompute sparse connections between nearby particles.
    const pairs = [];
    const maxPairs = 52;
    for (let i = 0; i < totalParticles && pairs.length < maxPairs; i += 1) {
      const ax = basePositions[i * 3];
      const ay = basePositions[i * 3 + 1];
      const az = basePositions[i * 3 + 2];
      let closest = -1;
      let closestDistanceSq = 2.35 * 2.35;
      for (let j = i + 1; j < totalParticles; j += 1) {
        const dx = basePositions[j * 3] - ax;
        const dy = basePositions[j * 3 + 1] - ay;
        const dz = basePositions[j * 3 + 2] - az;
        const distanceSq = dx * dx + dy * dy + dz * dz;
        if (distanceSq < closestDistanceSq) {
          closestDistanceSq = distanceSq;
          closest = j;
        }
      }
      if (closest >= 0) pairs.push([i, closest]);
    }

    const linePositions = new Float32Array(pairs.length * 6);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineSegments = new THREE.LineSegments(lineGeometry, lineMaterial);
    lineSegments.frustumCulled = false;
    lineSegments.renderOrder = 1;
    group.add(lineSegments);

    const applyTheme = (nextDarkMode) => {
      const nextPalette = readPalette(heroSection);
      const colors = getThemeColors(nextPalette, nextDarkMode);
      layerEntries.forEach((entry) => {
        entry.material.color.copy(colors[entry.colorKey]);
        entry.material.opacity = entry.baseOpacity * colors.opacityScale;
      });
      lineMaterial.color.copy(colors.line);
      lineMaterial.opacity = colors.lineOpacity;
    };
    canvas.__heroSceneTheme = applyTheme;

    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 1160 ? 16.4 : 14.2;
      camera.updateProjectionMatrix();
    };

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };

    const handlePointerMove = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      const rect = heroSection.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      target.x = Math.max(-1, Math.min(1, nx));
      target.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    let elapsed = 0;
    let rafId = null;
    let lastTime = 0;
    let inView = true;
    let disposed = false;

    const isActive = () => inView && !document.hidden && !disposed;

    const updatePositions = (time) => {
      for (let i = 0; i < totalParticles; i += 1) {
        const offset = i * 3;
        const phase = phases[i];
        const speed = speeds[i];
        const amp = amplitudes[i];
        currentPositions[offset] = basePositions[offset]
          + Math.sin(time * speed + phase) * amp;
        currentPositions[offset + 1] = basePositions[offset + 1]
          + Math.cos(time * speed * 0.82 + phase * 1.27) * amp;
        currentPositions[offset + 2] = basePositions[offset + 2]
          + Math.sin(time * speed * 0.58 + phase * 0.71) * amp * 0.65;
      }

      layerEntries.forEach((entry) => {
        const attribute = entry.geometry.getAttribute('position');
        const array = attribute.array;
        const start = entry.startIndex * 3;
        const end = start + entry.count * 3;
        array.set(currentPositions.subarray(start, end));
        attribute.needsUpdate = true;
      });

      const lineArray = lineGeometry.getAttribute('position').array;
      for (let p = 0; p < pairs.length; p += 1) {
        const [first, second] = pairs[p];
        const firstOffset = first * 3;
        const secondOffset = second * 3;
        const lineOffset = p * 6;
        lineArray[lineOffset] = currentPositions[firstOffset];
        lineArray[lineOffset + 1] = currentPositions[firstOffset + 1];
        lineArray[lineOffset + 2] = currentPositions[firstOffset + 2];
        lineArray[lineOffset + 3] = currentPositions[secondOffset];
        lineArray[lineOffset + 4] = currentPositions[secondOffset + 1];
        lineArray[lineOffset + 5] = currentPositions[secondOffset + 2];
      }
      lineGeometry.getAttribute('position').needsUpdate = true;
    };

    const tick = (now) => {
      rafId = null;
      if (!isActive()) {
        lastTime = 0;
        return;
      }
      if (!lastTime) lastTime = now;
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += delta;

      pointer.x += (target.x - pointer.x) * 0.045;
      pointer.y += (target.y - pointer.y) * 0.045;

      group.position.x = -pointer.x * 0.5;
      group.position.y = pointer.y * 0.3;
      group.rotation.y = pointer.x * 0.055;
      group.rotation.x = -pointer.y * 0.035;

      updatePositions(elapsed);
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (rafId === null && isActive()) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    };

    const renderStaticFrame = () => {
      updatePositions(elapsed);
      if (width > 0 && height > 0) renderer.render(scene, camera);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();
    renderStaticFrame();
    start();

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
        resize();
        if (!isActive()) renderStaticFrame();
      })
      : null;
    resizeObserver?.observe(container);

    const intersectionObserver = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          if (inView) start();
          else stop();
        },
        { threshold: 0.01 }
      )
      : null;
    intersectionObserver?.observe(container);

    heroSection.addEventListener('pointermove', handlePointerMove, { passive: true });
    heroSection.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      disposed = true;
      stop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      heroSection.removeEventListener('pointermove', handlePointerMove);
      heroSection.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (canvas.__heroSceneTheme === applyTheme) {
        delete canvas.__heroSceneTheme;
      }
      layerEntries.forEach((entry) => {
        entry.geometry.dispose();
        entry.material.dispose();
      });
      lineGeometry.dispose();
      lineMaterial.dispose();
      texture?.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas?.__heroSceneTheme) {
      canvas.__heroSceneTheme(darkMode);
    }
  }, [darkMode]);

  return (
    <div className="hero-three-layer" aria-hidden="true">
      <canvas ref={canvasRef} className="hero-three-canvas" />
    </div>
  );
};

export default HeroScene;
