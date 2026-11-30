'use client';

import { useEffect, useRef } from 'react';

/** Decorative, low-cost Three.js backdrop for the landing hero. */
export default function HeroWaveform() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    let frame = 0;
    let disposed = false;
    let resizeObserver;

    const setup = async () => {
      try {
        const THREE = await import('three');
        if (disposed) return;
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0xffffff, 0);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
        camera.position.z = 18;

        const points = [];
        const count = 150;
        for (let i = 0; i < count; i += 1) {
          const x = (i / (count - 1) - 0.5) * 23;
          const envelope = Math.exp(-Math.pow(x / 7.2, 2));
          const y = Math.sin(i * 0.42) * envelope * 1.5 + Math.sin(i * 0.13) * envelope * 0.55;
          points.push(new THREE.Vector3(x, y, 0));
        }

        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
          color: '#9a7af4',
          transparent: true,
          opacity: 0.48,
        });
        const wave = new THREE.Line(geometry, material);
        scene.add(wave);

        const resize = () => {
          const { width, height } = canvas.getBoundingClientRect();
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.position.z = width < 640 ? 27 : 18;
          camera.updateProjectionMatrix();
        };
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(canvas);
        resize();

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const render = (time = 0) => {
          if (disposed) return;
          if (!reducedMotion) wave.rotation.y = Math.sin(time * 0.00022) * 0.045;
          renderer.render(scene, camera);
          if (!reducedMotion) frame = window.requestAnimationFrame(render);
        };
        render();

        return () => {
          geometry.dispose();
          material.dispose();
          renderer.dispose();
        };
      } catch (error) {
        // The landing page remains usable if WebGL or Three.js is unavailable.
        console.warn('Hero waveform unavailable:', error);
      }
    };

    let cleanupScene;
    setup().then((cleanup) => {
      cleanupScene = cleanup;
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      cleanupScene?.();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="hero-waveform" />;
}
