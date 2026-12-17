import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, AnimatePresence } from "motion/react";
import { ButterflyData, ButterflyNode } from "../types";
import { MyopiaTheme } from "../lib/themes";
import { Sparkles, FileText, ArrowRight, X, ChevronRight, ChevronLeft, GitCommit, AlertTriangle, ShieldCheck } from "lucide-react";

const TOC_STAGE_NAMES = [
  "Intervention / Catalyst",
  "Activity & Output",
  "Early Outcome",
  "Systemic Shift",
  "Long-Term Impact"
];

const TOC_STAGE_SHORT = [
  "01. Catalyst",
  "02. Output",
  "03. Outcome",
  "04. Shift",
  "05. Impact"
];

const TOC_STAGE_CODES = ["CATALYST", "OUTPUT", "OUTCOME", "SHIFT", "IMPACT"];

interface ButterflyVisualProps {
  data: ButterflyData;
  theme: MyopiaTheme;
  povStance?: string;
  onModalToggle?: (open: boolean) => void;
}

export default function ButterflyVisual({ data, theme, povStance, onModalToggle }: ButterflyVisualProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [exploded, setExploded] = useState(false);
  const [activeNode, setActiveNode] = useState<ButterflyNode | null>(null);
  const [showExplainModal, setShowExplainModal] = useState(false);
  const [viewedNodes, setViewedNodes] = useState<string[]>([]);

  useEffect(() => {
    if (activeNode && !viewedNodes.includes(activeNode.id)) {
      setViewedNodes((prev) => [...prev, activeNode.id]);
    }
  }, [activeNode, viewedNodes]);

  useEffect(() => {
    onModalToggle?.(activeNode !== null || showExplainModal);
  }, [activeNode, showExplainModal, onModalToggle]);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 15);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    containerRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const light1 = new THREE.DirectionalLight(theme.threeColor1, 1.8);
    light1.position.set(-6, 4, 8);
    scene.add(light1);

    const light2 = new THREE.DirectionalLight(theme.threeColor2, 1.4);
    light2.position.set(6, -4, 8);
    scene.add(light2);

    // Create a wireframe Butterfly mesh structure with hierarchical pivots
    const butterflyGroup = new THREE.Group();
    scene.add(butterflyGroup);

    const leftWingGroup = new THREE.Group();
    butterflyGroup.add(leftWingGroup);

    const rightWingGroup = new THREE.Group();
    butterflyGroup.add(rightWingGroup);

    // Beautiful curve shape for wings
    const leftWingShape = new THREE.Shape();
    leftWingShape.moveTo(0, 0);
    leftWingShape.quadraticCurveTo(-1.5, 2.5, -3, 2);
    leftWingShape.quadraticCurveTo(-3.5, 0.5, -2.5, -1);
    leftWingShape.quadraticCurveTo(-2, -3, -0.5, -2);
    leftWingShape.lineTo(0, 0);

    const leftWingGeo = new THREE.ShapeGeometry(leftWingShape);
    const wingMat = new THREE.MeshBasicMaterial({
      color: theme.threeColor1,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });
    const leftWingMesh = new THREE.Mesh(leftWingGeo, wingMat);
    leftWingGroup.add(leftWingMesh);

    const rightWingShape = new THREE.Shape();
    rightWingShape.moveTo(0, 0);
    rightWingShape.quadraticCurveTo(1.5, 2.5, 3, 2);
    rightWingShape.quadraticCurveTo(3.5, 0.5, 2.5, -1);
    rightWingShape.quadraticCurveTo(2, -3, 0.5, -2);
    rightWingShape.lineTo(0, 0);

    const rightWingGeo = new THREE.ShapeGeometry(rightWingShape);
    const rightWingMesh = new THREE.Mesh(rightWingGeo, wingMat);
    rightWingGroup.add(rightWingMesh);

    const bodyPoints = [
      new THREE.Vector3(0, 2.2, 0),
      new THREE.Vector3(0.1, 1.5, 0.1),
      new THREE.Vector3(0, 0, 0.2),
      new THREE.Vector3(-0.1, -1.8, 0.1),
      new THREE.Vector3(0, -2.5, 0)
    ];
    const bodyGeo = new THREE.BufferGeometry().setFromPoints(bodyPoints);
    const bodyMat = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 });
    const bodyLine = new THREE.Line(bodyGeo, bodyMat);
    butterflyGroup.add(bodyLine);

    // Particle system
    const particleCount = 200;
    const partGeo = new THREE.BufferGeometry();
    const posArray = new Float32Array(particleCount * 3);
    const velArray = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 4;
      posArray[i + 1] = (Math.random() - 0.5) * 4;
      posArray[i + 2] = (Math.random() - 0.5) * 2;

      velArray[i] = (Math.random() - 0.5) * 0.35;
      velArray[i + 1] = (Math.random() - 0.5) * 0.35;
      velArray[i + 2] = (Math.random() - 0.5) * 0.35;
    }

    partGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    const partMat = new THREE.PointsMaterial({
      size: 0.14,
      color: theme.threeColor2,
      transparent: true,
      opacity: 0,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      if (!exploded) {
        // Slow flapping using sine waves applied to rotational matrices
        const flapRate = Math.sin(elapsed * 4.5) * 0.55;
        leftWingGroup.rotation.y = flapRate;
        rightWingGroup.rotation.y = -flapRate;

        // Hover movement of butterfly group
        butterflyGroup.position.y = Math.sin(elapsed * 1.3) * 0.22;
        butterflyGroup.rotation.z = Math.cos(elapsed * 0.8) * 0.05;
      } else {
        // Explode triggers
        const extremeFlap = Math.sin(elapsed * 35) * 0.65;
        leftWingGroup.rotation.y = extremeFlap;
        rightWingGroup.rotation.y = -extremeFlap;

        // scale down butterfly mesh smoothly
        if (butterflyGroup.scale.x > 0.01) {
          butterflyGroup.scale.subScalar(0.04);
        }

        // expand particles
        const posAttr = partGeo.attributes.position;
        const positions = posAttr.array as Float32Array;
        
        if (partMat.opacity < 1.0) partMat.opacity += 0.06;

        for (let i = 0; i < particleCount * 3; i++) {
          positions[i] += velArray[i];
          velArray[i] *= 1.01;
        }
        posAttr.needsUpdate = true;
        particles.rotation.y += 0.008;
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
      leftWingGeo.dispose();
      rightWingGeo.dispose();
      wingMat.dispose();
      bodyGeo.dispose();
      bodyMat.dispose();
      partGeo.dispose();
      partMat.dispose();
    };
  }, [exploded, theme]);

  const handleExplode = () => {
    setExploded(true);
  };

  const handleNext = () => {
    if (!activeNode) return;
    const currentIndex = data.nodes.findIndex((n) => n.id === activeNode.id);
    if (currentIndex < data.nodes.length - 1) {
      setActiveNode(data.nodes[currentIndex + 1]);
    } else {
      setActiveNode(null); // Direct the user out of the pop-up when the last items are complete
    }
  };

  const handlePrevious = () => {
    if (!activeNode) return;
    const currentIndex = data.nodes.findIndex((n) => n.id === activeNode.id);
    if (currentIndex > 0) {
      setActiveNode(data.nodes[currentIndex - 1]);
    } else {
      setActiveNode(data.nodes[data.nodes.length - 1]); // cycle
    }
  };

  const isLightMode = Boolean(theme.isLightMode);

  return (
    <div className={`relative w-full h-[100vh] flex items-center justify-center overflow-hidden transition-all duration-800 ${theme.bgColor} ${theme.fontSans}`}>
      {/* Background Grid Canvas */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full z-0 opacity-40 pointer-events-none" />

      {/* Screen Overlay Content */}
      {!activeNode && (
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 h-full flex flex-col justify-between py-12 pointer-events-none">
          
          {/* Title Block */}
          <div className="space-y-1.5 mt-20 sm:mt-12 text-center sm:text-left pointer-events-auto">
            <span className={`text-[10px] tracking-widest uppercase flex items-center justify-center sm:justify-start gap-1.5 font-bold ${theme.accentText}`}>
              <Sparkles className="w-3.5 h-3.5" /> Model II · Causal Feedback Cascade
            </span>
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2">
              <h2 className={`text-3xl md:text-4xl font-black tracking-tight ${isLightMode ? "text-stone-900" : "text-white"} ${theme.fontDisplay}`}>
                The Butterfly Effect
              </h2>
              <span className={`text-xs uppercase font-mono tracking-wider font-semibold ${isLightMode ? "text-emerald-700" : "text-[#00ffaa]"}`}>
                Causal Sequence
              </span>
            </div>
            {povStance && (
              <p className={`text-xs md:text-sm italic font-mono max-w-2xl text-center sm:text-left leading-relaxed mt-1 pl-3 border-l-2 ${
                isLightMode ? "text-stone-700 border-stone-300 font-medium" : "text-gray-400 border-white/10"
              }`}>
                "{povStance}"
              </p>
            )}
          </div>

          {/* Dynamic Interactive Flow State */}
          <AnimatePresence mode="wait">
            {!exploded ? (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex flex-col items-center justify-center mb-24 pointer-events-auto"
              >
                <button
                  onClick={() => setShowExplainModal(true)}
                  className={`px-7 py-4 border text-xs font-bold tracking-widest uppercase transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-md ${theme.borderRadius} ${
                    isLightMode
                      ? "bg-[#059669] text-white border-[#059669] hover:bg-[#047857]"
                      : `${theme.accentText} ${theme.borderColor} bg-white/5 hover:bg-white hover:text-black`
                  } hover:scale-105`}
                >
                  inspect causal feedback cascade
                </button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-xl mx-auto mb-16 pointer-events-auto flex flex-col justify-center items-center"
              >
                {/* Visual Theory of Change Sequence Guide */}
                <div className="w-full flex items-center justify-center gap-1 sm:gap-2 flex-wrap mb-4 px-2">
                  {TOC_STAGE_SHORT.map((stageLabel, sIdx) => {
                    const isViewed = viewedNodes.includes(data.nodes[sIdx]?.id || "");
                    const isCurrent = activeNode?.id === data.nodes[sIdx]?.id;
                    return (
                      <div key={sIdx} className="flex items-center gap-1">
                        <span className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded transition-colors ${
                          isCurrent
                            ? isLightMode ? "bg-emerald-100 text-emerald-900 font-bold" : "bg-[#00ffaa]/20 text-[#00ffaa] font-bold"
                            : isViewed
                            ? isLightMode ? "text-stone-700 bg-stone-100 font-medium" : "text-zinc-300 bg-white/5"
                            : isLightMode ? "text-stone-400" : "text-zinc-500"
                        }`}>
                          {stageLabel}
                        </span>
                        {sIdx < 4 && <span className="text-[9px] opacity-40 font-mono">→</span>}
                      </div>
                    );
                  })}
                </div>

                {/* Visual Nudge to Click Nodes */}
                <div className={`text-[10px] sm:text-xs font-mono tracking-widest uppercase mb-6 flex items-center gap-1.5 animate-pulse px-4 py-1.5 border rounded-full select-none text-center ${
                  isLightMode
                    ? "bg-white/95 text-emerald-800 border-emerald-300 shadow-sm font-bold"
                    : "bg-neutral-950/80 text-[#00ffaa] border-[#00ffaa]/20"
                }`}>
                  <span>✦ Select a Theory of Change stage to inspect causal assumptions & risks</span>
                </div>

                {/* SVG interactive horizontal node line */}
                <div className="relative w-full overflow-x-auto no-scrollbar pb-10">
                  <div className="relative w-max min-w-[650px] md:min-w-full h-[150px] flex items-center justify-between px-6 sm:px-4 md:gap-0 mx-auto">
                    {/* Flow lines in background */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
                      <defs>
                        <linearGradient id="laserGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#00ffaa" />
                          <stop offset="50%" stopColor="#00e5ff" />
                          <stop offset="100%" stopColor="#ff4d4d" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 24 75 L 1200 75"
                        stroke="url(#laserGrad)"
                        strokeWidth="2"
                        fill="none"
                        strokeDasharray="4 6"
                      />
                    </svg>

                    {/* Nodes arranged sequentially */}
                    {data.nodes.map((node, idx) => {
                    const isSelected = activeNode?.id === node.id;
                    const stepNum = idx + 1;
                    const stageCode = TOC_STAGE_CODES[idx] || "STAGE";
                    return (
                      <button
                        key={node.id}
                        onClick={() => setActiveNode(node)}
                        className={`w-14 h-14 border flex flex-col items-center justify-center transition-all duration-300 relative group cursor-pointer ${theme.borderRadius} ${
                          isSelected
                            ? isLightMode
                              ? "border-[#059669] bg-[#059669]/15 text-[#059669] scale-110 shadow-md font-black"
                              : "border-[#00ffaa] bg-[#00ffaa]/15 text-[#00ffaa] scale-115 shadow-[0_0_20px_rgba(0,255,170,0.3)]"
                            : isLightMode
                            ? "border-stone-300 bg-white text-stone-900 hover:border-stone-500 shadow-sm"
                            : "border-white/10 bg-neutral-900 text-gray-400 hover:border-[#00ffaa]/50 hover:text-white"
                        }`}
                        title={node.label}
                      >
                        <span className="font-mono text-xs font-bold">0{stepNum}</span>
                        <span className="text-[7.5px] font-mono tracking-tighter opacity-80 uppercase font-semibold">{stageCode}</span>

                        {/* Label of current order (exactly 3-word summary requested) */}
                        <span className={`absolute -bottom-10 left-1/2 -translate-x-1/2 w-20 md:w-28 text-center text-[9px] font-mono leading-tight block transition-colors uppercase font-medium ${
                          isLightMode ? "text-stone-800 group-hover:text-black font-semibold" : "text-gray-400 group-hover:text-white"
                        }`}>
                          {node.summary3Word || node.label2Word}
                        </span>
                      </button>
                    );
                  })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="h-4" />
        </div>
      )}

      {/* Deep Immersive Modal Dialog when node is clicked */}
      <AnimatePresence>
        {activeNode && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop Blur overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveNode(null)}
              className={`absolute inset-0 backdrop-blur-md cursor-pointer ${
                isLightMode ? "bg-stone-900/60" : "bg-black/95 backdrop-blur-3xl"
              }`}
            />

            {/* Modal Card content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className={`relative w-full max-w-lg border p-6 md:p-8 shadow-2xl z-10 flex flex-col justify-between overflow-hidden ${theme.borderRadius} ${
                isLightMode
                  ? "bg-white text-stone-900 border-stone-300 shadow-stone-900/20"
                  : `bg-neutral-950 text-white ${theme.borderColor}`
              }`}
            >
              {/* Reset/X Close Button */}
              <button
                onClick={() => setActiveNode(null)}
                className={`absolute top-4 right-4 p-2 rounded-full transition-all duration-200 cursor-pointer ${
                  isLightMode
                    ? "text-stone-500 hover:text-stone-900 hover:bg-stone-100"
                    : "text-gray-400 hover:text-white bg-white/5 hover:bg-white/10"
                }`}
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div>
                <div className={`flex items-center justify-between gap-2 mb-4 border-b pb-3 ${isLightMode ? "border-stone-200" : "border-white/5"}`}>
                  <span className={`text-[10px] uppercase tracking-widest rounded-full font-bold px-2.5 py-1 border ${
                    isLightMode
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                      : `bg-white/5 ${theme.borderColor} ${theme.accentText}`
                  }`}>
                    ToC Stage {data.nodes.findIndex((n) => n.id === activeNode.id) + 1}: {activeNode.tocStage || TOC_STAGE_NAMES[data.nodes.findIndex((n) => n.id === activeNode.id)] || "Causal Step"}
                  </span>
                  <span className={`text-[10px] font-mono font-bold ${isLightMode ? "text-stone-600" : "text-zinc-400"}`}>
                    {viewedNodes.length === 5 ? (
                      <span className={isLightMode ? "text-emerald-700 font-black" : "text-[#00ffaa]"}>✓ 5/5 completed</span>
                    ) : (
                      `Progress: ${viewedNodes.length}/5`
                    )}
                  </span>
                </div>

                <div className="flex items-baseline justify-between mb-3">
                  <h4 className={`text-2xl font-bold tracking-tight ${isLightMode ? "text-stone-900" : "text-white"} ${theme.fontDisplay}`}>
                    {activeNode.label}
                  </h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border shrink-0 ${
                    isLightMode
                      ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                      : "bg-[#00ffaa]/10 text-[#00ffaa] border-[#00ffaa]/20"
                  }`}>
                    {activeNode.summary3Word || activeNode.label2Word || "CASCADE"}
                  </span>
                </div>

                <p className={`text-sm leading-relaxed mb-5 font-sans ${isLightMode ? "text-stone-800 font-medium" : "text-gray-300 font-light"}`}>
                  {activeNode.description}
                </p>

                {/* Theory of Change Causal Assumption */}
                <div className={`p-3.5 rounded-xl border mb-3 ${isLightMode ? "bg-blue-50/70 border-blue-200 text-stone-900" : "bg-blue-950/20 border-blue-800/40 text-stone-200"}`}>
                  <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 mb-1">
                    <GitCommit className="w-3.5 h-3.5" />
                    <span>Underlying Causal Assumption</span>
                  </div>
                  <p className={`text-xs leading-relaxed ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-300 font-light"}`}>
                    {activeNode.assumption || `Assumes that initial stakeholder adoption and behavioral substitution proceed smoothly without early regulatory prohibition.`}
                  </p>
                </div>

                {/* Theory of Change Breakdown Risk */}
                <div className={`p-3.5 rounded-xl border mb-4 ${isLightMode ? "bg-amber-50/70 border-amber-200 text-stone-900" : "bg-amber-950/20 border-amber-800/40 text-stone-200"}`}>
                  <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Causal Breakdown Risk & Friction</span>
                  </div>
                  <p className={`text-xs leading-relaxed ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-300 font-light"}`}>
                    {activeNode.riskOrCounter || `Vulnerability: Habituation lock-in, unpriced systemic externalities, or regulatory blowback could distort outcomes.`}
                  </p>
                </div>
              </div>

              {/* Citation quote board */}
              <div className={`p-4 rounded-2xl mb-6 border ${
                isLightMode ? "bg-stone-100/80 border-stone-200" : "bg-black/40 border-white/5"
              }`}>
                <div className="text-[9px] font-bold tracking-wider uppercase mb-1.5 flex items-center justify-between">
                  <div className={`flex items-center gap-1.5 ${theme.accentText}`}>
                    <FileText className="w-3.5 h-3.5" /> Research Footprint
                  </div>
                  {activeNode.isAiGenerated && (
                    <div className="flex items-center gap-1 text-[#D9534F] text-[9px] font-black">
                      <Sparkles className="w-3 h-3" /> AI GENERATED
                    </div>
                  )}
                </div>
                <p className={`text-[11px] italic leading-relaxed font-sans mt-2 ${isLightMode ? "text-stone-700 font-medium" : "text-zinc-400"}`}>
                  "{activeNode.citation}"
                </p>
              </div>

              {/* Navigation controls */}
              <div className={`flex justify-between items-center gap-4 border-t pt-4 ${isLightMode ? "border-stone-200" : "border-white/5"}`}>
                <button
                  onClick={handlePrevious}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    isLightMode
                      ? "bg-stone-100 text-stone-700 hover:bg-stone-200"
                      : "bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
                  }`}
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                
                <button
                  onClick={() => setActiveNode(null)}
                  className={`px-5 py-2 text-xs font-semibold tracking-wider uppercase cursor-pointer rounded-full shadow-sm ${
                    isLightMode
                      ? "bg-stone-900 text-white hover:bg-stone-800"
                      : "bg-white text-black hover:bg-neutral-200"
                  } ${theme.borderRadius}`}
                >
                  Done
                </button>

                <button
                  onClick={handleNext}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    isLightMode
                      ? "bg-stone-100 text-stone-700 hover:bg-stone-200"
                      : "bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
                  }`}
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Explanation Popup Modal before Butterfly Effect Theory of Change */}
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
                    Theory of Change Framework
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className={`text-2xl font-bold tracking-tight ${isLightMode ? "text-stone-900" : "text-white"} ${theme.fontDisplay}`}>
                    The Butterfly Effect as Theory of Change
                  </h3>
                  <p className={`font-mono text-[10px] uppercase tracking-widest font-bold ${isLightMode ? "text-stone-600" : "text-zinc-500"}`}>
                    Mapping Causal Chains from Catalyst to Deep Time
                  </p>
                </div>

                <div className="space-y-3">
                  <div className={`space-y-1 p-3.5 rounded-xl border ${
                    isLightMode ? "bg-stone-50 border-stone-200 text-stone-900" : "bg-neutral-900/40 border-white/5"
                  }`}>
                    <span className={`text-[9px] font-mono uppercase tracking-widest font-extrabold ${theme.accentText}`}>
                      ✦ The Causal Pathway:
                    </span>
                    <p className={`text-xs leading-relaxed font-sans ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-300 font-light"}`}>
                      In policy and systems design, a Theory of Change traces the exact sequence: an initial <strong>Intervention</strong> produces direct <strong>Activities & Outputs</strong>, which shape <strong>Early Outcomes</strong> and habits, reorganizing institutions into a <strong>Systemic Shift</strong>, ultimately dictating our <strong>Long-Term Impact</strong> across generations.
                    </p>
                  </div>

                  <div className={`space-y-1 p-3.5 rounded-xl border ${
                    isLightMode ? "bg-emerald-50/70 border-emerald-200 text-stone-900" : "bg-neutral-900/40 border-[#00ffaa]/20"
                  }`}>
                    <span className={`text-[9px] font-mono uppercase tracking-widest font-extrabold ${
                      isLightMode ? "text-emerald-800" : "text-[#00ffaa]"
                    }`}>
                      ✦ Causal Assumptions & Risks:
                    </span>
                    <p className={`text-xs leading-relaxed font-sans ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-300 font-light"}`}>
                      Every transition along this pathway relies on unstated assumptions about human adoption and market behavior. Inspecting each node reveals where small initial choices create outsized, multi-decade ripples.
                    </p>
                  </div>
                </div>

                <div className={`border-t pt-4 ${isLightMode ? "border-stone-200" : "border-white/5"}`}>
                  <button
                    onClick={() => {
                      setShowExplainModal(false);
                      handleExplode();
                    }}
                    className={`w-full py-3.5 text-xs font-display font-black tracking-widest uppercase transition-all duration-200 cursor-pointer text-center ${
                      isLightMode
                        ? "bg-stone-900 text-white hover:bg-stone-800 shadow-md"
                        : "bg-white text-black hover:bg-neutral-200"
                    } ${theme.borderRadius}`}
                  >
                    Explore Theory of Change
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
