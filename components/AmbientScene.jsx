'use client';

import { useEffect, useRef } from 'react';

/** A quiet, shared Three.js sound halo used behind every route. */
export default function AmbientScene() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let disposed = false;
    let frameId = 0;
    let renderer;
    let cleanupScene;

    async function mountScene() {
      try {
        const THREE = await import('three');
        if (disposed) return undefined;

        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
        camera.position.set(0, 0, 10);

        const halo = new THREE.Group();
        scene.add(halo);
        const materials = [];
        const geometries = [];
        const ringColors = [0x8b5cf6, 0x6d8ef7, 0xb09aff];

        ringColors.forEach((color, index) => {
          const geometry = new THREE.TorusGeometry(2.25 + index * 0.46, 0.006, 4, 140);
          const material = new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.34 - index * 0.07,
          });
          const ring = new THREE.Mesh(geometry, material);
          ring.rotation.x = Math.PI * (0.29 + index * 0.13);
          ring.rotation.y = Math.PI * (0.1 + index * 0.16);
          halo.add(ring);
          geometries.push(geometry);
          materials.push(material);
        });

        const dotGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(90 * 3);
        for (let i = 0; i < 90; i += 1) {
          const angle = i * 2.39996;
          const radius = 1.6 + (i % 17) * 0.1;
          positions[i * 3] = Math.cos(angle) * radius;
          positions[i * 3 + 1] = Math.sin(angle) * radius;
          positions[i * 3 + 2] = Math.sin(angle * 0.6) * 0.6;
        }
        dotGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const dotMaterial = new THREE.PointsMaterial({
          color: 0x8b5cf6,
          size: 0.025,
          transparent: true,
          opacity: 0.42,
          sizeAttenuation: true,
        });
        halo.add(new THREE.Points(dotGeometry, dotMaterial));
        geometries.push(dotGeometry);
        materials.push(dotMaterial);

        const resize = () => {
          const { width, height } = canvas.getBoundingClientRect();
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.position.z = width < 640 ? 12 : 10;
          camera.updateProjectionMatrix();
        };
        const observer = new ResizeObserver(resize);
        observer.observe(canvas);
        resize();

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const draw = (time = 0) => {
          if (disposed) return;
          if (!reducedMotion) {
            halo.rotation.y = time * 0.000045;
            halo.rotation.z = Math.sin(time * 0.00016) * 0.04;
          }
          renderer.render(scene, camera);
          if (!reducedMotion) frameId = window.requestAnimationFrame(draw);
        };
        draw();

        return () => {
          observer.disconnect();
          geometries.forEach((geometry) => geometry.dispose());
          materials.forEach((material) => material.dispose());
          renderer.dispose();
        };
      } catch (error) {
        // Keep the app fully usable when WebGL is unavailable.
        console.warn('Ambient scene unavailable:', error);
        return undefined;
      }
    }

    mountScene().then((cleanup) => {
      cleanupScene = cleanup;
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      cleanupScene?.();
    };
  }, []);

  return (
    <div className="ambient-scene" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
