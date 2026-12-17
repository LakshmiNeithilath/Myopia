import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, AnimatePresence } from "motion/react";
import { IcebergData } from "../types";
import { MyopiaTheme } from "../lib/themes";
import { Sparkles, X, Layers, ShieldCheck, AlertCircle, ArrowRight } from "lucide-react";

interface IcebergVisualProps {
  data: IcebergData;
  theme: MyopiaTheme;
  povStance?: string;
  onModalToggle?: (open: boolean) => void;
  onProceed?: () => void;
}

export default function IcebergVisual({ data, theme, povStance, onModalToggle, onProceed }: IcebergVisualProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shattered, setShattered] = useState(false);
  const [showMatrixModal, setShowMatrixModal] = useState(false);
  const [showExplainModal, setShowExplainModal] = useState(false);

  useEffect(() => {
    onModalToggle?.(showMatrixModal || showExplainModal);
  }, [showMatrixModal, showExplainModal, onModalToggle]);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 1.5, 24);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    containerRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    // Light colors from dynamic theme configuration
    const dirLight1 = new THREE.DirectionalLight(theme.threeColor1, 2.0);
    dirLight1.position.set(-8, 5, 10);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(theme.threeColor2, 1.2);
    dirLight2.position.set(8, -5, 5);
    scene.add(dirLight2);

    const group = new THREE.Group();
    scene.add(group);

    // Generate low-poly Iceberg
    const upperGeo = new THREE.ConeGeometry(5.2, 7.5, 6, 3);
    const lowerGeo = new THREE.ConeGeometry(5.8, 12, 6, 3);
    lowerGeo.rotateX(Math.PI);

    // Apply vertex noise
    const upperPosAttr = upperGeo.attributes.position;
    for (let i = 0; i < upperPosAttr.count; i++) {
      const x = upperPosAttr.getX(i);
      const y = upperPosAttr.getY(i);
      const z = upperPosAttr.getZ(i);
      if (Math.abs(y - 3.75) > 0.1 && Math.abs(y + 3.75) > 0.1) {
        upperPosAttr.setX(i, x + (Math.random() - 0.5) * 1.5);
        upperPosAttr.setY(i, y + (Math.random() - 0.5) * 0.8);
        upperPosAttr.setZ(i, z + (Math.random() - 0.5) * 1.5);
      }
    }
    upperGeo.computeVertexNormals();

    const lowerPosAttr = lowerGeo.attributes.position;
    for (let i = 0; i < lowerPosAttr.count; i++) {
      const x = lowerPosAttr.getX(i);
      const y = lowerPosAttr.getY(i);
      const z = lowerPosAttr.getZ(i);
      if (Math.abs(y - 6) > 0.1 && Math.abs(y + 6) > 0.1) {
        lowerPosAttr.setX(i, x + (Math.random() - 0.5) * 1.8);
        lowerPosAttr.setY(i, y + (Math.random() - 0.5) * 1.2);
        lowerPosAttr.setZ(i, z + (Math.random() - 0.5) * 1.8);
      }
    }
    lowerGeo.computeVertexNormals();

    // Use theme color 1
    const upperColor = new THREE.Color(theme.threeColor1);
    const lowerColor = new THREE.Color(theme.threeColor2);

    const upperMat = new THREE.MeshPhongMaterial({
      color: upperColor.clone().multiplyScalar(1.2),
      emissive: 0x050d18,
      specular: 0xffffff,
      shininess: 90,
      flatShading: true,
      transparent: true,
      opacity: 0.82,
    });
    const upperCone = new THREE.Mesh(upperGeo, upperMat);
    upperCone.position.y = 3.5;
    group.add(upperCone);

    const upperWireMat = new THREE.MeshBasicMaterial({
      color: theme.threeColor1,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const upperWire = new THREE.Mesh(upperGeo, upperWireMat);
    upperWire.position.y = 3.5;
    group.add(upperWire);

    const lowerMat = new THREE.MeshPhongMaterial({
      color: lowerColor,
      emissive: 0x000a12,
      specular: upperColor,
      shininess: 100,
      flatShading: true,
      transparent: true,
      opacity: 0.88,
    });
    const lowerCone = new THREE.Mesh(lowerGeo, lowerMat);
    lowerCone.position.y = -5.5;
    group.add(lowerCone);

    const lowerWireMat = new THREE.MeshBasicMaterial({
      color: theme.threeColor2,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const lowerWire = new THREE.Mesh(lowerGeo, lowerWireMat);
    lowerWire.position.y = -5.5;
    group.add(lowerWire);

    // Water plane
    const waterGeo = new THREE.RingGeometry(1, 10, 32);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshBasicMaterial({
      color: theme.threeColor1,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
      wireframe: true,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.y = 0;
    scene.add(water);

    // Particles/shards
    const shardCount = 300;
    const shardGeo = new THREE.BufferGeometry();
    const shardPos = new Float32Array(shardCount * 3);
    const shardVel = new Float32Array(shardCount * 3);

    for (let i = 0; i < shardCount * 3; i += 3) {
      shardPos[i] = (Math.random() - 0.5) * 6;
      shardPos[i + 1] = (Math.random() - 0.5) * 10;
      shardPos[i + 2] = (Math.random() - 0.5) * 6;

      shardVel[i] = shardPos[i] * (0.12 + Math.random() * 0.12);
      shardVel[i + 1] = shardPos[i + 1] * (0.12 + Math.random() * 0.12);
      shardVel[i + 2] = shardPos[i + 2] * (0.12 + Math.random() * 0.12);
    }

    shardGeo.setAttribute("position", new THREE.BufferAttribute(shardPos, 3));
    const shardMat = new THREE.PointsMaterial({
      size: 0.15,
      color: theme.threeColor1,
      transparent: true,
      opacity: 0,
    });
    const explosionParticles = new THREE.Points(shardGeo, shardMat);
    scene.add(explosionParticles);

    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      if (!shattered) {
        group.position.y = Math.sin(elapsed * 1.1) * 0.35;
        group.rotation.y = elapsed * 0.07;
        water.rotation.z = -elapsed * 0.02;
      } else {
        if (group.scale.x > 0.01) {
          group.scale.subScalar(0.06);
          camera.position.y += (-8 - camera.position.y) * 0.04;
          camera.position.z += (15 - camera.position.z) * 0.04;
          camera.lookAt(0, -2, 0);
        }

        const posAttr = shardGeo.attributes.position;
        const posArr = posAttr.array as Float32Array;
        const velArr = shardVel;

        if (shardMat.opacity < 0.9) shardMat.opacity += 0.04;

        for (let i = 0; i < shardCount * 3; i++) {
          posArr[i] += velArr[i];
          velArr[i] *= 0.95;
        }
        posAttr.needsUpdate = true;
        explosionParticles.rotation.y = elapsed * 0.08;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return;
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
      upperGeo.dispose();
      upperMat.dispose();
      lowerGeo.dispose();
      lowerMat.dispose();
      waterGeo.dispose();
      waterMat.dispose();
      shardGeo.dispose();
      shardMat.dispose();
    };
  }, [shattered, theme]);

  const handleShatter = () => {
    setShattered(true);
    setTimeout(() => {
      setShowMatrixModal(true);
    }, 850);
  };

  const isLightMode = Boolean(theme.isLightMode);

  return (
    <div className={`relative w-full h-[100vh] flex items-center justify-center overflow-hidden transition-all duration-800 ${theme.bgColor} ${theme.fontSans}`}>
      {/* Background Canvas */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full z-0 opacity-40 pointer-events-none" />

      {/* Narrative overlay */}
      {!showMatrixModal && (
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 h-full flex flex-col justify-between py-12 pointer-events-none">
          
          {/* Simple Flowy Header */}
          <div className="space-y-1.5 mt-20 sm:mt-16 text-center sm:text-left pointer-events-auto">
            <span className={`text-[10px] tracking-widest uppercase flex items-center justify-center sm:justify-start gap-1.5 font-bold ${theme.accentText}`}>
              <Sparkles className="w-3.5 h-3.5" /> Phase I: Systemic Fragility Assessment
            </span>
            <h2 className={`text-3xl md:text-4xl font-black tracking-tight ${isLightMode ? "text-stone-900" : "text-white"} ${theme.fontDisplay}`}>
              Consequence Iceberg
            </h2>
            {povStance && (
              <p className={`text-xs md:text-sm italic font-mono max-w-2xl text-center sm:text-left leading-relaxed mt-2 pl-3 border-l-2 ${
                isLightMode ? "text-stone-700 border-stone-300 font-medium" : "text-gray-400 border-white/10"
              }`}>
                "{povStance}"
              </p>
            )}
          </div>

          {/* Action button */}
          <AnimatePresence mode="wait">
            {!shattered ? (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-center justify-center mb-16 pointer-events-auto w-full max-w-md mx-auto gap-4"
              >
                <div className={`w-full text-center border p-4 backdrop-blur-md ${
                  isLightMode
                    ? "bg-white/95 border-stone-300 text-stone-900 shadow-sm"
                    : `${theme.borderColor} ${theme.cardBg}`
                } ${theme.borderRadius}`}>
                  <span className={`text-[9px] font-mono tracking-wider uppercase block mb-1 font-bold ${
                    isLightMode ? "text-stone-600" : "text-zinc-500"
                  }`}>
                    Proposed surface promise
                  </span>
                  <p className={`text-xs italic ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-300 font-light"}`}>
                    "{data.benefits[0] || "Simplification of system mechanics and immediate ease-of-use."}"
                  </p>
                </div>

                <button
                  onClick={() => setShowExplainModal(true)}
                  className={`px-7 py-4 border text-xs font-bold tracking-widest uppercase transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-md ${theme.borderRadius} ${
                    isLightMode
                      ? "bg-[#D9534F] text-white border-[#D9534F] hover:bg-[#C94743]"
                      : `${theme.accentText} ${theme.borderColor} bg-white/5 hover:bg-white hover:text-black`
                  } hover:scale-105`}
                >
                  Shatter to See Below
                </button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center mb-20 pointer-events-auto"
              >
                <button
                  onClick={() => setShowMatrixModal(true)}
                  className={`text-xs font-mono underline uppercase tracking-widest cursor-pointer transition-all ${
                    isLightMode ? "text-stone-700 hover:text-[#D9534F] font-bold" : "text-zinc-500 hover:text-cyan-400"
                  }`}
                >
                  Click to see the Chart again
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="h-4" />
        </div>
      )}

      {/* Gorgeous Single-Screen 2x2 Merton Matrix Pop-up Modal */}
      <AnimatePresence>
        {showMatrixModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setShowMatrixModal(false);
                onModalToggle?.(false);
              }}
              className={`absolute inset-0 backdrop-blur-md cursor-pointer ${
                isLightMode ? "bg-stone-900/60" : "bg-black/95 backdrop-blur-3xl"
              }`}
            />

            {/* Modal Card body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className={`relative w-full max-w-4xl border p-6 md:p-8 shadow-2xl z-10 flex flex-col justify-between overflow-y-auto max-h-[90vh] md:max-h-none ${theme.borderRadius} ${
                isLightMode
                  ? "bg-white text-stone-900 border-stone-300 shadow-stone-900/20"
                  : `bg-neutral-950 text-white ${theme.borderColor}`
              }`}
            >
              {/* Reset/X Close */}
              <button
                onClick={() => {
                  setShowMatrixModal(false);
                  onModalToggle?.(false);
                }}
                className={`absolute top-4 right-4 p-2 rounded-full transition-all duration-200 cursor-pointer z-10 ${
                  isLightMode
                    ? "text-stone-500 hover:text-stone-950 hover:bg-stone-100"
                    : "text-gray-400 hover:text-white bg-white/5 hover:bg-white/10"
                }`}
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className={`mb-6 border-b pb-3 ${isLightMode ? "border-stone-200" : "border-white/5"}`}>
                <span className={`text-[10px] uppercase tracking-widest font-black ${theme.accentText}`}>
                  Robert K. Merton's 2x2 Matrix Analysis
                </span>
                <h3 className={`text-2xl mt-1 font-bold tracking-tight ${isLightMode ? "text-stone-900" : "text-white"} ${theme.fontDisplay}`}>
                  Merton's Decision Matrix
                </h3>
              </div>

              {/* Four Quadrants Mean Explanation at Grade 8 simplicity */}
              <div className={`p-4 border rounded-xl mb-6 space-y-2 ${
                isLightMode ? "bg-stone-100/80 border-stone-200" : "bg-white/5 border-white/10"
              }`}>
                <span className={`text-[10px] font-mono uppercase tracking-widest font-extrabold ${
                  isLightMode ? "text-[#0284C7]" : "text-cyan-400"
                }`}>✦ How to read this chart:</span>
                <p className={`text-xs leading-relaxed font-sans ${isLightMode ? "text-stone-700 font-medium" : "text-zinc-300 font-light"}`}>
                  Decisions have ripples we planned for, and ripples we didn't expect. This chart splits them into four groups:
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-1 font-mono text-[9px] uppercase tracking-wider">
                  <div className={`p-2 rounded border ${
                    isLightMode ? "bg-cyan-50 border-cyan-200 text-cyan-950" : "bg-cyan-950/40 border-cyan-500/20 text-cyan-300"
                  }`}>
                    <strong className={`block ${isLightMode ? "text-cyan-900 font-black" : "text-white"}`}>Q1: Planned Success</strong> What we wanted to happen, and it turned out great!
                  </div>
                  <div className={`p-2 rounded border ${
                    isLightMode ? "bg-amber-50 border-amber-200 text-amber-950" : "bg-amber-950/40 border-amber-500/20 text-amber-300"
                  }`}>
                    <strong className={`block ${isLightMode ? "text-amber-900 font-black" : "text-white"}`}>Q2: Known Trade-offs</strong> Bad things we knew we would have to accept.
                  </div>
                  <div className={`p-2 rounded border ${
                    isLightMode ? "bg-emerald-50 border-emerald-200 text-emerald-950" : "bg-emerald-950/40 border-emerald-500/20 text-emerald-300"
                  }`}>
                    <strong className={`block ${isLightMode ? "text-emerald-900 font-black" : "text-white"}`}>Q3: Happy Surprises</strong> Good things we did not plan for but happened anyway.
                  </div>
                  <div className={`p-2 rounded border ${
                    isLightMode ? "bg-rose-50 border-rose-200 text-rose-950" : "bg-red-950/40 border-red-500/20 text-red-350 animate-pulse"
                  }`}>
                    <strong className={`block ${isLightMode ? "text-rose-900 font-black" : "text-white"}`}>Q4: Hidden Dangers</strong> Bad surprises we didn't see coming that backfire.
                  </div>
                </div>
              </div>

              {/* Robust 2x2 Grid with Academic Axes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5 mb-4 sm:mb-8 relative">
                
                {/* Crosshairs */}
                <div className={`hidden md:block absolute left-1/2 top-0 bottom-0 w-[1px] pointer-events-none -translate-x-1/2 z-0 ${
                  isLightMode ? "bg-stone-200" : "bg-white/5"
                }`} />
                <div className={`hidden md:block absolute top-1/2 left-0 right-0 h-[1px] pointer-events-none -translate-y-1/2 z-0 ${
                  isLightMode ? "bg-stone-200" : "bg-white/5"
                }`} />

                {/* Quadrant I: Intended + Beneficial (Planned Success) */}
                <div className={`p-4 sm:p-5 border flex flex-col justify-between relative transition-all duration-300 z-10 ${theme.borderRadius} ${
                  isLightMode
                    ? "bg-cyan-50/50 border-cyan-200 text-stone-900 hover:bg-cyan-50 hover:border-cyan-300 shadow-sm"
                    : "bg-neutral-900/60 border-white/5 text-white hover:bg-[#0E1B24]/40 hover:border-cyan-500/30"
                } group`}>
                  <div>
                    <div className="flex items-center justify-between mb-3.5">
                      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${
                        isLightMode ? "bg-cyan-100 border-cyan-300 text-cyan-900" : "bg-cyan-950/60 border-cyan-500/20 text-cyan-400"
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                        <span className="text-[8.5px] font-mono tracking-widest font-bold uppercase">
                          INTENDED // BENEFICIAL (Q-I)
                        </span>
                      </div>
                      <ShieldCheck className={`w-4 h-4 ${isLightMode ? "text-cyan-700" : "text-cyan-400 opacity-60 group-hover:opacity-100"} transition-opacity`} />
                    </div>
                    <h5 className={`text-base font-bold tracking-tight ${isLightMode ? "text-cyan-950" : "text-white"} ${theme.fontDisplay}`}>
                      {data.quadrants.plannedSuccess.label2Word}
                    </h5>
                    <p className={`text-xs leading-relaxed mt-2 font-sans ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-300 font-light"}`}>
                      {data.quadrants.plannedSuccess.text}
                    </p>
                  </div>
                  <div className={`border-t mt-4 pt-2.5 flex items-center justify-between ${isLightMode ? "border-cyan-200" : "border-white/5"}`}>
                    <span className={`text-[10px] uppercase tracking-wider font-mono font-bold ${isLightMode ? "text-stone-600" : "text-zinc-500"}`}>
                      PLANNED TARGET
                    </span>
                    <span className={`text-[9.5px] italic font-mono max-w-[200px] flex items-center gap-1 ${isLightMode ? "text-cyan-800 font-medium" : "text-cyan-400/80"}`} title={data.quadrants.plannedSuccess.citation}>
                      <span className="truncate">{data.quadrants.plannedSuccess.citation}</span>
                      {data.quadrants.plannedSuccess.isAiGenerated && <Sparkles className="w-3 h-3 text-[#D9534F] shrink-0" title="AI Generated Possibility" />}
                    </span>
                  </div>
                </div>

                {/* Quadrant III: Unintended + Beneficial (Serendipitous Spillovers) */}
                <div className={`p-4 sm:p-5 border flex flex-col justify-between relative transition-all duration-300 z-10 ${theme.borderRadius} ${
                  isLightMode
                    ? "bg-emerald-50/50 border-emerald-200 text-stone-900 hover:bg-emerald-50 hover:border-emerald-300 shadow-sm"
                    : "bg-neutral-900/60 border-white/5 text-white hover:bg-[#0F281E]/40 hover:border-emerald-500/30"
                } group`}>
                  <div>
                    <div className="flex items-center justify-between mb-3.5">
                      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${
                        isLightMode ? "bg-emerald-100 border-emerald-300 text-emerald-900" : "bg-emerald-950/60 border-emerald-500/20 text-[#00FFAA]"
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[8.5px] font-mono tracking-widest font-bold uppercase">
                          UNINTENDED // BENEFICIAL (Q-III)
                        </span>
                      </div>
                      <Sparkles className={`w-4 h-4 ${isLightMode ? "text-emerald-700" : "text-[#00FFAA] opacity-60 group-hover:opacity-100"} transition-opacity`} />
                    </div>
                    <h5 className={`text-base font-bold tracking-tight ${isLightMode ? "text-emerald-950" : "text-white"} ${theme.fontDisplay}`}>
                      {data.quadrants.serendipitousSpillovers.label2Word}
                    </h5>
                    <p className={`text-xs leading-relaxed mt-2 font-sans ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-300 font-light"}`}>
                      {data.quadrants.serendipitousSpillovers.text}
                    </p>
                  </div>
                  <div className={`border-t mt-4 pt-2.5 flex items-center justify-between ${isLightMode ? "border-emerald-200" : "border-white/5"}`}>
                    <span className={`text-[10px] uppercase tracking-wider font-mono font-bold ${isLightMode ? "text-stone-600" : "text-zinc-500"}`}>
                      SPILLOVER SURPRISE
                    </span>
                    <span className={`text-[9.5px] italic font-mono max-w-[200px] flex items-center gap-1 ${isLightMode ? "text-emerald-800 font-medium" : "text-emerald-400/80"}`} title={data.quadrants.serendipitousSpillovers.citation}>
                      <span className="truncate">{data.quadrants.serendipitousSpillovers.citation}</span>
                      {data.quadrants.serendipitousSpillovers.isAiGenerated && <Sparkles className="w-3 h-3 text-[#D9534F] shrink-0" title="AI Generated Possibility" />}
                    </span>
                  </div>
                </div>

                {/* Quadrant II: Intended + Detrimental (Known Trade-offs) */}
                <div className={`p-4 sm:p-5 border flex flex-col justify-between relative transition-all duration-300 z-10 ${theme.borderRadius} ${
                  isLightMode
                    ? "bg-amber-50/50 border-amber-200 text-stone-900 hover:bg-amber-50 hover:border-amber-300 shadow-sm"
                    : "bg-neutral-900/60 border-white/5 text-white hover:bg-[#2D2110]/40 hover:border-amber-500/30"
                } group`}>
                  <div>
                    <div className="flex items-center justify-between mb-3.5">
                      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${
                        isLightMode ? "bg-amber-100 border-amber-300 text-amber-900" : "bg-amber-950/60 border-amber-500/20 text-amber-500"
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        <span className="text-[8.5px] font-mono tracking-widest font-bold uppercase">
                          INTENDED // DETRIMENTAL (Q-II)
                        </span>
                      </div>
                      <AlertCircle className={`w-4 h-4 ${isLightMode ? "text-amber-700" : "text-amber-500 opacity-60 group-hover:opacity-100"} transition-opacity`} />
                    </div>
                    <h5 className={`text-base font-bold tracking-tight ${isLightMode ? "text-amber-950" : "text-white"} ${theme.fontDisplay}`}>
                      {data.quadrants.knownTradeoffs.label2Word}
                    </h5>
                    <p className={`text-xs leading-relaxed mt-2 font-sans ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-300 font-light"}`}>
                      {data.quadrants.knownTradeoffs.text}
                    </p>
                  </div>
                  <div className={`border-t mt-4 pt-2.5 flex items-center justify-between ${isLightMode ? "border-amber-200" : "border-white/5"}`}>
                    <span className={`text-[10px] uppercase tracking-wider font-mono font-bold ${isLightMode ? "text-stone-600" : "text-zinc-500"}`}>
                      ACCEPTED PRICE
                    </span>
                    <span className={`text-[9.5px] italic font-mono max-w-[200px] flex items-center gap-1 ${isLightMode ? "text-amber-800 font-medium" : "text-amber-500/80"}`} title={data.quadrants.knownTradeoffs.citation}>
                      <span className="truncate">{data.quadrants.knownTradeoffs.citation}</span>
                      {data.quadrants.knownTradeoffs.isAiGenerated && <Sparkles className="w-3 h-3 text-[#D9534F] shrink-0" title="AI Generated Possibility" />}
                    </span>
                  </div>
                </div>

                {/* Quadrant IV: Unintended + Detrimental (Unintended Risks) */}
                <div className={`p-5 border flex flex-col justify-between relative transition-all duration-300 z-10 ${theme.borderRadius} ${
                  isLightMode
                    ? "bg-rose-50/50 border-rose-200 text-stone-900 hover:bg-rose-50 hover:border-rose-300 shadow-sm"
                    : "bg-neutral-900/60 border-white/5 text-white hover:bg-[#2C1113]/40 hover:border-red-500/40"
                } group`}>
                  <div>
                    <div className="flex items-center justify-between mb-3.5">
                      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${
                        isLightMode ? "bg-rose-100 border-rose-300 text-rose-900" : "bg-red-950/60 border-red-500/20 text-red-400"
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-bounce" />
                        <span className="text-[8.5px] font-mono tracking-widest font-bold uppercase">
                          UNINTENDED // DETRIMENTAL (Q-IV)
                        </span>
                      </div>
                      <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
                    </div>
                    <h5 className={`text-base font-bold tracking-tight ${isLightMode ? "text-rose-950" : "text-white"} ${theme.fontDisplay}`}>
                      {data.quadrants.perverseRisks.label2Word}
                    </h5>
                    <p className={`text-xs leading-relaxed mt-2 font-sans ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-300 font-light"}`}>
                      {data.quadrants.perverseRisks.text}
                    </p>
                  </div>
                  <div className={`border-t mt-4 pt-2.5 flex items-center justify-between ${isLightMode ? "border-rose-200" : "border-white/5"}`}>
                    <span className={`text-[10px] uppercase tracking-widest font-mono font-bold animate-pulse ${
                      isLightMode ? "text-rose-700" : "text-red-500/90"
                    }`}>
                      PERVERSE THREAT
                    </span>
                    <span className={`text-[9.5px] italic font-mono max-w-[200px] flex items-center gap-1 ${isLightMode ? "text-rose-800 font-medium" : "text-red-400/80"}`} title={data.quadrants.perverseRisks.citation}>
                      <span className="truncate">{data.quadrants.perverseRisks.citation}</span>
                      {data.quadrants.perverseRisks.isAiGenerated && <Sparkles className="w-3 h-3 text-[#D9534F] shrink-0" title="AI Generated Possibility" />}
                    </span>
                  </div>
                </div>

              </div>

              {/* Close matrix back to main view */}
              <div className={`flex justify-end border-t pt-4 ${isLightMode ? "border-stone-200" : "border-white/5"}`}>
                <button
                  onClick={() => {
                    setShowMatrixModal(false);
                    onModalToggle?.(false);
                  }}
                  className={`px-6 py-2.5 font-medium text-xs tracking-wider uppercase transition-all duration-200 cursor-pointer rounded-full ${
                    isLightMode
                      ? "bg-stone-900 text-white hover:bg-stone-800"
                      : "bg-neutral-900 border border-white/10 hover:bg-neutral-800 text-white"
                  }`}
                >
                  Close Chart
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Explanation Popup Modal before Consequence Iceberg Merton Matrix */}
      <AnimatePresence>
        {showExplainModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowExplainModal(false)}
              className={`absolute inset-0 backdrop-blur-md cursor-pointer ${
                isLightMode ? "bg-stone-900/60" : "bg-black/95 backdrop-blur-3xl"
              }`}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className={`relative w-full max-w-lg border p-6 md:p-8 shadow-2xl z-10 flex flex-col justify-between overflow-hidden ${theme.borderRadius} ${
                isLightMode ? "bg-white text-stone-900 border-stone-300 shadow-stone-900/20" : `bg-neutral-950 text-white ${theme.borderColor}`
              }`}
            >
              <button
                onClick={() => setShowExplainModal(false)}
                className={`absolute top-4 right-4 p-2 rounded-full transition-all duration-200 cursor-pointer ${
                  isLightMode ? "text-stone-500 hover:text-stone-900 hover:bg-stone-100" : "text-gray-400 hover:text-white bg-white/5 hover:bg-white/10"
                }`}
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-6">
                <div className={`flex items-center gap-2 border-b pb-3 ${isLightMode ? "border-stone-200" : "border-white/5"}`}>
                  <span className={`text-[10px] uppercase tracking-widest rounded-full font-bold px-2.5 py-1 border ${
                    isLightMode ? "bg-stone-100 border-stone-300 text-stone-800" : `bg-white/5 ${theme.borderColor} ${theme.accentText}`
                  }`}>
                    EXPLAINER // LOOKING UNDER THE SURFACE
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className={`text-2xl font-bold tracking-tight ${isLightMode ? "text-stone-900" : "text-white"} ${theme.fontDisplay}`}>
                    The Consequence Iceberg
                  </h3>
                  <p className={`font-mono text-[10px] uppercase tracking-widest font-bold ${isLightMode ? "text-stone-600" : "text-zinc-500"}`}>
                    Uncovering Hidden Systemic Ripples
                  </p>
                </div>

                <div className="space-y-4">
                  <div className={`space-y-1.5 p-4 rounded-xl border ${
                    isLightMode ? "bg-stone-50 border-stone-200 text-stone-900" : "bg-neutral-900/40 border-white/5"
                  }`}>
                    <span className={`text-[9px] font-mono uppercase tracking-widest font-extrabold ${theme.accentText}`}>
                      ✦ What we are doing:
                    </span>
                    <p className={`text-xs leading-relaxed font-sans ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-300 font-light"}`}>
                      We are splitting your idea into simple groups: what we see on the surface versus the hidden effects buried deep underwater.
                    </p>
                  </div>

                  <div className={`space-y-1.5 p-4 rounded-xl border ${
                    isLightMode ? "bg-rose-50/70 border-rose-200 text-stone-900" : "bg-neutral-900/40 border-[#FF4D4D]/20"
                  }`}>
                    <span className={`text-[9px] font-mono uppercase tracking-widest font-extrabold ${
                      isLightMode ? "text-[#D9534F]" : "text-[#FF4D4D]"
                    }`}>
                      ✦ What this means:
                    </span>
                    <p className={`text-xs leading-relaxed font-sans ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-300 font-light"}`}>
                      By planning ahead, we can spot good and bad surprises before they actually happen and save our future world.
                    </p>
                  </div>
                </div>

                <div className={`border-t pt-4 ${isLightMode ? "border-stone-200" : "border-white/5"}`}>
                  <button
                    onClick={() => {
                      setShowExplainModal(false);
                      handleShatter();
                    }}
                    className={`w-full py-3.5 text-xs font-display font-black tracking-widest uppercase transition-all duration-200 cursor-pointer text-center ${
                      isLightMode
                        ? "bg-stone-900 text-white hover:bg-stone-800 shadow-md"
                        : "bg-white text-black hover:bg-neutral-200"
                    } ${theme.borderRadius}`}
                  >
                    Shatter and Enter Analysis
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
