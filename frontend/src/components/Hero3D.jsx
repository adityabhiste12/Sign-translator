import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function Hero3D() {
  const mountRef = useRef(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let scene, camera, renderer, particles, lines;
    let animationFrameId;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || 450;

      // 1. Scene & Camera
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
      camera.position.z = 220;

      // 2. Renderer
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);

      // 3. Create Hand / Neural Constellation Nodes
      const particleCount = 120;
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);

      const color1 = new THREE.Color('#aa3bff'); // Neon purple
      const color2 = new THREE.Color('#00f0ff'); // Neon cyan
      const color3 = new THREE.Color('#ffffff'); // Starlight

      // Generate nodes in an organic hand/sphere cloud pattern
      for (let i = 0; i < particleCount; i++) {
        const phi = Math.acos(-1 + (2 * i) / particleCount);
        const theta = Math.sqrt(particleCount * Math.PI) * phi;
        const radius = 65 + Math.sin(i * 0.5) * 15;

        // Position
        positions[i * 3] = radius * Math.cos(theta) * Math.sin(phi);
        positions[i * 3 + 1] = radius * Math.sin(theta) * Math.sin(phi) + Math.cos(i) * 10;
        positions[i * 3 + 2] = radius * Math.cos(phi);

        // Gradient color
        const mixed = color1.clone().lerp(color2, (positions[i * 3] + 80) / 160);
        if (i % 7 === 0) mixed.lerp(color3, 0.6);

        colors[i * 3] = mixed.r;
        colors[i * 3 + 1] = mixed.g;
        colors[i * 3 + 2] = mixed.b;
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      // Particle Material
      const pMaterial = new THREE.PointsMaterial({
        size: 3.2,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
      });

      particles = new THREE.Points(geometry, pMaterial);
      scene.add(particles);

      // 4. Connecting Lines Mesh
      const linePositions = [];
      const lineColors = [];
      const maxDistance = 38;

      for (let i = 0; i < particleCount; i++) {
        for (let j = i + 1; j < particleCount; j++) {
          const dx = positions[i * 3] - positions[j * 3];
          const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
          const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < maxDistance) {
            linePositions.push(
              positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
              positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]
            );
            const alpha = (1.0 - dist / maxDistance) * 0.45;
            lineColors.push(
              colors[i * 3] * alpha, colors[i * 3 + 1] * alpha, colors[i * 3 + 2] * alpha,
              colors[j * 3] * alpha, colors[j * 3 + 1] * alpha, colors[j * 3 + 2] * alpha
            );
          }
        }
      }

      const lineGeometry = new THREE.BufferGeometry();
      lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
      lineGeometry.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));

      const lineMaterial = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
      });

      lines = new THREE.LineSegments(lineGeometry, lineMaterial);
      scene.add(lines);

      // 5. Mouse Interaction
      const onMouseMove = (e) => {
        const rect = container.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      };

      window.addEventListener('mousemove', onMouseMove, { passive: true });

      // 6. Responsive Resize
      const onResize = () => {
        if (!container || !renderer || !camera) return;
        const newWidth = container.clientWidth;
        const newHeight = container.clientHeight || 450;
        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(newWidth, newHeight);
      };

      window.addEventListener('resize', onResize);

      // 7. Animation Loop
      let clock = new THREE.Clock();

      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();

        // Smooth mouse damping
        targetX += (mouseX * 0.4 - targetX) * 0.05;
        targetY += (mouseY * 0.4 - targetY) * 0.05;

        if (particles && lines) {
          particles.rotation.y = elapsedTime * 0.12 + targetX;
          particles.rotation.x = Math.sin(elapsedTime * 0.08) * 0.2 + targetY;

          lines.rotation.y = elapsedTime * 0.12 + targetX;
          lines.rotation.x = Math.sin(elapsedTime * 0.08) * 0.2 + targetY;
        }

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('resize', onResize);
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        if (renderer && renderer.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
          renderer.dispose();
        }
      };
    } catch (err) {
      console.warn('Hero3D WebGL initialization failed, fallback active:', err);
      setWebglError(true);
    }
  }, []);

  if (webglError) {
    return (
      <div className="hero-fallback-glow">
        <div className="glow-sphere pulse-glow"></div>
      </div>
    );
  }

  return (
    <div className="hero-3d-wrapper" ref={mountRef} aria-hidden="true" />
  );
}
