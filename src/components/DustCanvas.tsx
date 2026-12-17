import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function DustCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.z = 15;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    containerRef.current.appendChild(renderer.domElement);

    // Light glowing dust particles in void state
    const partCount = 1800;
    const geometry = new THREE.BufferGeometry();
    const posArray = new Float32Array(partCount * 3);
    const colorArray = new Float32Array(partCount * 3);

    for (let i = 0; i < partCount * 3; i += 3) {
      // Coordinate layout
      posArray[i] = (Math.random() - 0.5) * 35; // X
      posArray[i + 1] = (Math.random() - 0.5) * 35; // Y
      posArray[i + 2] = (Math.random() - 0.5) * 20; // Z

      // Color scheme (mostly soft white stars, some pale warning red/blue accents)
      const roll = Math.random();
      if (roll > 0.95) {
        // Piercing warning red dust accent
        colorArray[i] = 1.0;
        colorArray[i + 1] = 0.25;
        colorArray[i + 2] = 0.25;
      } else if (roll > 0.90) {
        // Celestial cyan/blue dust accent
        colorArray[i] = 0.3;
        colorArray[i + 1] = 0.8;
        colorArray[i + 2] = 1.0;
      } else {
        // Standard soft cosmic glow
        colorArray[i] = 0.7;
        colorArray[i + 1] = 0.7;
        colorArray[i + 2] = 0.7;
      }
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colorArray, 3));

    // Custom particle textures built with dynamic canvas gradient drawing
    const sprite = (() => {
      const canvas = document.createElement("canvas");
      canvas.width = 16;
      canvas.height = 16;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
        grad.addColorStop(0, "rgba(255, 255, 255, 1)");
        grad.addColorStop(0.3, "rgba(255, 255, 255, 0.8)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 16, 16);
      }
      return new THREE.CanvasTexture(canvas);
    })();

    const material = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      map: sprite,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      // Slow spatial drifting
      particles.rotation.y = elapsed * 0.015;
      particles.rotation.x = elapsed * 0.008;

      // Animate some sinusoidal wave through particles coordinates
      const positions = geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < partCount; i++) {
        const id = i * 3;
        // Make individual particles bob slightly over time
        positions[id + 1] += Math.sin(elapsed + positions[id]) * 0.001;
      }
      geometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;

      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
    };
  }, []);

  return <div className="absolute inset-0 w-full h-full pointer-events-none z-0" ref={containerRef} id="dust-canvas" />;
}
