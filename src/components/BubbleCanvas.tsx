import { useEffect, useRef } from "react";
import * as THREE from "three";

interface BubbleCanvasProps {
  onBurst: () => void;
  isBursting: boolean;
}

export default function BubbleCanvas({ onBurst, isBursting }: BubbleCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const bubbleRef = useRef<THREE.Mesh | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);

  // Mouse tracking for subtle tilt effect
  const mouse = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Create scene with soft off-white ambient tone matching clinical style (#FAFAFA)
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 6;
    cameraRef.current = camera;

    // Custom WebGLRenderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight1.position.set(5, 10, 7);
    scene.add(dirLight1);

    // Colorful point lights to cast iridescence sheen on bubble curves
    const pinkLight = new THREE.PointLight(0xff4d4d, 2.5, 10);
    pinkLight.position.set(-3, 3, 2);
    scene.add(pinkLight);

    const blueLight = new THREE.PointLight(0x00ffff, 2, 10);
    blueLight.position.set(3, -3, 2);
    scene.add(blueLight);

    // Create Iridescent Bubble Mesh
    const geometry = new THREE.SphereGeometry(1.6, 64, 64);
    
    // Premium physical material with iridescence & transmission support
    const material = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.1,
      transmission: 0.95, // high transparency
      thickness: 1.2, // glass refract thickness
      ior: 1.35, // refraction index
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      iridescence: 1.0, // heavy beautiful iridescence
      iridescenceIOR: 1.5,
      iridescenceThicknessRange: [100, 350],
      transparent: true,
      opacity: 0.9,
    });

    const bubble = new THREE.Mesh(geometry, material);
    scene.add(bubble);
    bubbleRef.current = bubble;

    // Create some floating glitter particles surrounding the bubble
    const partCount = 80;
    const partGeo = new THREE.BufferGeometry();
    const posArray = new Float32Array(partCount * 3);

    for (let i = 0; i < partCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 8;
      posArray[i + 1] = (Math.random() - 0.5) * 8;
      posArray[i + 2] = (Math.random() - 0.5) * 4;
    }

    partGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    const partMat = new THREE.PointsMaterial({
      size: 0.06,
      color: 0x000000,
      transparent: true,
      opacity: 0.2,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);
    particlesRef.current = particles;

    // Handle mouse move
    const handleMouseMove = (e: MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      mouse.current.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.current.targetY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Animation variables
    let clock = new THREE.Clock();
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      
      // Interpolate mouse coordinates for fluid movement
      mouse.current.x += (mouse.current.targetX - mouse.current.x) * 0.05;
      mouse.current.y += (mouse.current.targetY - mouse.current.y) * 0.05;

      // Gently rotate and float bubble using sine wave on Y
      if (bubble) {
        bubble.rotation.y = elapsed * 0.15 + mouse.current.x * 0.3;
        bubble.rotation.x = elapsed * 0.1 + mouse.current.y * 0.3;
        bubble.position.y = Math.sin(elapsed * 1.5) * 0.15;
        bubble.position.x = mouse.current.x * 0.2;
      }

      // Rotate surrounding glitter particles
      if (particles) {
        particles.rotation.y = elapsed * 0.05;
        particles.rotation.x = -elapsed * 0.02;
      }

      // Handle scale explosion if bursting state triggers
      if (isBursting && bubble) {
        // Explode scale and fade out
        bubble.scale.addScalar(0.08);
        (bubble.material as THREE.Material).opacity -= 0.05;
        
        // Disintegrate particle system of glitter
        if (particles) {
          particles.scale.addScalar(0.04);
          (particles.material as THREE.PointsMaterial).opacity -= 0.02;
        }

        if (bubble.scale.x > 2.5) {
          onBurst();
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize event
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
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      partGeo.dispose();
      partMat.dispose();
    };
  }, [isBursting, onBurst]);

  return (
    <div 
      className="absolute inset-0 w-full h-full cursor-pointer overflow-hidden" 
      ref={containerRef}
      id="landing-bubble-canvas"
    />
  );
}
