import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, AnimatePresence } from "motion/react";
import { HouseData, HouseTier } from "../types";
import { MyopiaTheme } from "../lib/themes";
import { Sparkles, HeartHandshake, Eye, X, ChevronRight, ChevronLeft, Heart, MessageSquare, AlertTriangle, BookOpen, Check } from "lucide-react";

export function getTierCriticalExample(tier: HouseTier): string {
  if (tier.criticalExample) return tier.criticalExample;
  switch (tier.level) {
    case 1:
      return "Historical precedent: Early industrial agrochemical scaling delivered record harvests for two decades before permanently compromising groundwater aquifers and soil microbiome diversity.";
    case 2:
      return "Historical precedent: Unregulated rapid expansion of algorithmic credit scoring promised financial inclusion but systematically disenfranchised vulnerable communities through opaque proxy variables.";
    case 3:
      return "Contemporary case: Social engagement feeds eliminated physical connection barriers but fractured shared communal commons, trading deep relational safety for hyper-accelerated engagement.";
    case 4:
      return "Contemporary case: Algorithmic workplace optimization eroded artisan and professional dignity by reducing nuanced human judgment into rigid numerical throughput quotas.";
    case 5:
      return "Civilizational case: Monopolized digital infrastructure colonized open intellectual discovery, channeling creative inquiry into walled corporate monetization loops.";
    default:
      return "Historical precedent: Rapid technological deployment frequently pressures essential community baselines before regulatory frameworks adapt.";
  }
}

export function getTierCriticalCommentary(tier: HouseTier): string {
  if (tier.criticalCommentary) return tier.criticalCommentary;
  switch (tier.level) {
    case 1:
      return "While immediate operational throughput expands, the physical biological foundation—soil, air, water, and biological vitality—is treated as an unpriced infinite sink. Those who suffer primary toxic exposure rarely share in the initial economic profits.";
    case 2:
      return "Short-term safety guarantees frequently mask systemic single-point-of-failure vulnerabilities. By removing organic friction, the system becomes fragile to sudden supply or geopolitical shocks.";
    case 3:
      return "Convenience displaces mutual interdependence. When relationships are mediated by automated platforms, genuine solidarity is replaced by transactional consumer convenience that atrophies civic trust.";
    case 4:
      return "True human self-worth stems from self-directed mastery and community recognition. Packaging self-worth into standardized metrics alienates individuals from their own intrinsic purpose.";
    case 5:
      return "Flourishing requires pluralistic horizons and democratic participation. Technocratic solutions often mistake maximal consumption for spiritual, creative, and ecological flourishing.";
    default:
      return "Critically examining who bears the hidden costs of efficiency reveals unaddressed structural inequalities across cohorts.";
  }
}

export function getTierSystemicAssumptions(tier: HouseTier): string {
  if (tier.systemicAssumptions) return tier.systemicAssumptions;
  return "Assumes that computational or economic efficiency directly correlates with holistic human well-being without diminishing vital baselines.";
}

export function getTierCounterPerspective(tier: HouseTier): string {
  if (tier.counterPerspective) return tier.counterPerspective;
  return "Alternative frameworks prioritize multi-century relational resilience, slow technology, and precautionary stewardship over immediate optimization.";
}

export function getTierLever(tier: HouseTier): string {
  if (tier.lever) return tier.lever;
  switch (tier.level) {
    case 1:
      return "Statutory Minimum Life-Support Allocation & Cap on Essential Commons";
    case 2:
      return "Mandatory Redundancy Buffers & Automated Grid Emergency Failover Protocols";
    case 3:
      return "Participatory Public Assembly Charters & Community Trust Endowment Rights";
    case 4:
      return "Decentralized Skill Recognition Registries & Universal Creator Micro-Stipends";
    case 5:
      return "Centennial Endowment for Intergenerational Arts, Philosophy, and Planetary Research";
    default:
      return "Statutory Minimum Life-Support Allocation & Cap on Essential Commons";
  }
}

export function getTierMetric(tier: HouseTier): string {
  if (tier.metric) return tier.metric;
  switch (tier.level) {
    case 1:
      return "Zero unmitigated threshold breaches / 100% vital baseline access preserved";
    case 2:
      return "Sub-15ms regional failover response / Zero catastrophic cascading blackouts";
    case 3:
      return "≥85% active civic quorum engagement across multi-generational cohorts";
    case 4:
      return "Equalized access to vocational resources regardless of socioeconomic lineage";
    case 5:
      return "100-year index tracking exploratory ecological and artistic preservation covenants";
    default:
      return "Zero unmitigated threshold breaches / 100% vital baseline access preserved";
  }
}

export function getTierBarrier(tier: HouseTier): string {
  if (tier.barrier) return tier.barrier;
  switch (tier.level) {
    case 1:
      return "Jurisdictional fragmentation across regional water and public utility agencies";
    case 2:
      return "Underfunded local maintenance reserves and vendor proprietary lock-in";
    case 3:
      return "Algorithmic silo polarization and commercial privatization of public commons";
    case 4:
      return "Credential gatekeeping and monopolistic labor platform valuation algorithms";
    case 5:
      return "Quarterly corporate financial discounting and short-term political election cycles";
    default:
      return "Jurisdictional fragmentation across regional water and public utility agencies";
  }
}

export function getTierLabel(tier: HouseTier): string {
  if (tier.label2Word && tier.label2Word !== "PSYCHE" && tier.label2Word !== "string") {
    return tier.label2Word;
  }
  switch (tier.level) {
    case 1:
      return "PLANETARY STABILITY";
    case 2:
      return "INFRASTRUCTURE RESILIENCE";
    case 3:
      return "COMMUNAL RECIPROCITY";
    case 4:
      return "AGENCY & VOCATION";
    case 5:
      return "DEEP TIME FLOURISHING";
    default:
      return "PLANETARY STABILITY";
  }
}

export function getTierDefaultImpact(tier: HouseTier): string {
  if (tier.impact && tier.impact.length > 10) return tier.impact;
  switch (tier.level) {
    case 1:
      return "Ensures essential water tables, soil systems, and air currents remain intact for descendants.";
    case 2:
      return "Guarantees reliable thermal protection, secure habitations, and risk buffers against sudden systemic shocks.";
    case 3:
      return "Fosters civic cohesion, shared cultural repositories, and mutual care networks across neighborhood circles.";
    case 4:
      return "Empowers individuals with vocational autonomy, recognized contributions, and institutional dignity.";
    case 5:
      return "Expands philosophical self-actualization, artistic inquiry, and stewardship horizons spanning deep time.";
    default:
      return "Ensures essential water tables, soil systems, and air currents remain intact for descendants.";
  }
}

interface HouseVisualProps {
  data: HouseData;
  theme: MyopiaTheme;
  povStance?: string;
  onModalToggle?: (open: boolean) => void;
  tierReflections?: Record<number, string>;
  onSaveTierReflection?: (level: number, note: string) => void;
  onOpenReflectionDrawer?: () => void;
}

export default function HouseVisual({
  data,
  theme,
  povStance,
  onModalToggle,
  tierReflections,
  onSaveTierReflection,
  onOpenReflectionDrawer,
}: HouseVisualProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // House structural collapse state
  const [collapsed, setCollapsed] = useState(false);
  
  // Modal state - starts with null
  const [selectedTier, setSelectedTier] = useState<HouseTier | null>(null);
  const [showExplainModal, setShowExplainModal] = useState(false);
  const [pendingTier, setPendingTier] = useState<HouseTier | null>(null);
  const [viewedTiers, setViewedTiers] = useState<number[]>([]);
  const [localNote, setLocalNote] = useState("");
  const [savedNoteSuccess, setSavedNoteSuccess] = useState(false);

  useEffect(() => {
    if (selectedTier) {
      const existing = tierReflections?.[selectedTier.level] || selectedTier.userReflection || "";
      setLocalNote(existing);
      setSavedNoteSuccess(false);
    }
  }, [selectedTier, tierReflections]);

  const handleSaveLocalReflection = () => {
    if (!selectedTier) return;
    onSaveTierReflection?.(selectedTier.level, localNote);
    setSavedNoteSuccess(true);
    setTimeout(() => setSavedNoteSuccess(false), 2000);
  };

  useEffect(() => {
    if (selectedTier && !viewedTiers.includes(selectedTier.level)) {
      setViewedTiers((prev) => [...prev, selectedTier.level]);
    }
  }, [selectedTier, viewedTiers]);

  // Sync collapsed with selectedTier state (Fully visible standing tall at first, deforms on click only!)
  useEffect(() => {
    setCollapsed(selectedTier !== null || showExplainModal);
    onModalToggle?.(selectedTier !== null || showExplainModal);
  }, [selectedTier, showExplainModal, onModalToggle]);

  // Sorted tiers (5 is peak / Flourishing, 1 is base / Survival)
  const sortedTiers = [...data.tiers].sort((a, b) => b.level - a.level);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(5, 5, 15);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    containerRef.current.appendChild(renderer.domElement);

    // Grid color matches theme.threeColor2
    const gridHelper = new THREE.GridHelper(20, 20, theme.threeColor2, 0x1d1d1d);
    gridHelper.position.y = -2;
    scene.add(gridHelper);

    // Construct 3D blueprint house using line paths
    const vertices = [
      // Base Box square (y between -2 and 1)
      [-1.5, -2, -1.5], [1.5, -2, -1.5],
      [1.5, -2, -1.5], [1.5, -2, 1.5],
      [1.5, -2, 1.5], [-1.5, -2, 1.5],
      [-1.5, -2, 1.5], [-1.5, -2, -1.5],

      [-1.5, 1, -1.5], [1.5, 1, -1.5],
      [1.5, 1, -1.5], [1.5, 1, 1.5],
      [1.5, 1, 1.5], [-1.5, 1, 1.5],
      [-1.5, 1, 1.5], [-1.5, 1, -1.5],

      // Verticals connect
      [-1.5, -2, -1.5], [-1.5, 1, -1.5],
      [1.5, -2, -1.5], [1.5, 1, -1.5],
      [1.5, -2, 1.5], [1.5, 1, 1.5],
      [-1.5, -2, 1.5], [-1.5, 1, 1.5],

      // Roof Gable (peak at y: 2.8, x: 0)
      [-1.5, 1, -1.5], [0, 2.8, -1.5],
      [1.5, 1, -1.5], [0, 2.8, -1.5],
      [-1.5, 1, 1.5], [0, 2.8, 1.5],
      [1.5, 1, 1.5], [0, 2.8, 1.5],
      [0, 2.8, -1.5], [0, 2.8, 1.5],
    ];

    // Build Line segments
    const positions = new Float32Array(vertices.flat());
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.LineBasicMaterial({
      color: theme.threeColor1,
      linewidth: 3,
      transparent: true,
      opacity: 0.85
    });

    const houseLine = new THREE.LineSegments(geometry, material);
    scene.add(houseLine);

    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      // Camera orbital panning
      if (!collapsed) {
        camera.position.x = Math.sin(elapsed * 0.12) * 11 + 3;
        camera.position.z = Math.cos(elapsed * 0.12) * 11 + 3;
        camera.lookAt(0, 0, 0);

        // Gentle floating
        houseLine.position.y = Math.sin(elapsed * 1.3) * 0.12;

        // Reset positions if returning from collapse
        const posAttr = geometry.attributes.position;
        const currentData = posAttr.array as Float32Array;
        const originalData = vertices.flat();
        let changed = false;
        for (let i = 0; i < currentData.length; i++) {
          if (Math.abs(currentData[i] - originalData[i]) > 0.01) {
            currentData[i] += (originalData[i] - currentData[i]) * 0.12;
            changed = true;
          }
        }
        if (changed) {
          posAttr.needsUpdate = true;
        }
      } else {
        // Flat origami collapse calculation
        const posAttr = geometry.attributes.position;
        const currentData = posAttr.array as Float32Array;

        for (let i = 0; i < vertices.length; i++) {
          const idxY = i * 3 + 1;
          const targetY = -2.0;
          if (currentData[idxY] > targetY + 0.05) {
            currentData[idxY] -= (currentData[idxY] - targetY) * 0.08;
          }
        }
        posAttr.needsUpdate = true;

        // swing perspective zoom
        camera.position.x += (0 - camera.position.x) * 0.03;
        camera.position.y += (14 - camera.position.y) * 0.03;
        camera.position.z += (8 - camera.position.z) * 0.03;
        camera.lookAt(0, -2, 0);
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
      geometry.dispose();
      material.dispose();
      gridHelper.dispose();
    };
  }, [collapsed, theme]);

  const handleNext = () => {
    if (!selectedTier) return;
    const currentIndex = sortedTiers.findIndex((t) => t.level === selectedTier.level);
    if (currentIndex > 0) {
      setSelectedTier(sortedTiers[currentIndex - 1]);
    } else {
      setSelectedTier(null); // Direct the user out of the pop-up on the last item
    }
  };

  const handlePrevious = () => {
    if (!selectedTier) return;
    const currentIndex = sortedTiers.findIndex((t) => t.level === selectedTier.level);
    if (currentIndex < sortedTiers.length - 1) {
      setSelectedTier(sortedTiers[currentIndex + 1]);
    } else {
      setSelectedTier(sortedTiers[0]);
    }
  };

  const isLightMode = Boolean(theme.isLightMode);

  return (
    <div className={`relative w-full h-[100vh] flex items-center justify-center overflow-hidden transition-all duration-800 ${theme.bgColor} ${theme.fontSans}`}>
      {/* Background Drawing Canvas */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full z-0 opacity-40 pointer-events-none" />

      {/* Narrative overlay */}
      {!selectedTier && (
        <div className="relative z-10 w-full max-w-4xl mx-auto px-6 h-full flex flex-col justify-between py-12 pointer-events-none">
          
          {/* Simple title */}
          <div className="space-y-1.5 mt-20 sm:mt-12 text-center sm:text-left pointer-events-auto">
            <span className={`text-[10px] tracking-widest uppercase flex items-center justify-center sm:justify-start gap-1.5 font-bold ${theme.accentText}`}>
              <Sparkles className="w-3.5 h-3.5" /> Phase III: House of Needs Analysis
            </span>
            <h2 className={`text-3xl md:text-4xl font-black tracking-tight ${isLightMode ? "text-stone-900" : "text-white"} ${theme.fontDisplay}`}>
              House of Needs Mapping
            </h2>
            {povStance && (
              <p className={`text-xs md:text-sm italic font-mono max-w-2xl text-center sm:text-left leading-relaxed mt-2 pl-3 border-l-2 ${
                isLightMode ? "text-stone-700 border-stone-300 font-medium" : "text-gray-400 border-white/10"
              }`}>
                "{povStance}"
              </p>
            )}
          </div>

          {/* Dynamic Interactive Pyramid */}
          <div className="w-full flex justify-center py-6">
            <div className="flex flex-col gap-2 max-w-md w-full pointer-events-auto">
              {sortedTiers.map((tier) => {
                // triangular stacking layout bounds
                const tierWidths = [
                  "w-full",       // Level 1: Survival
                  "w-[88%]",      // Level 2: Safety
                  "w-[76%]",      // Level 3: Belonging
                  "w-[64%]",      // Level 4: Esteem
                  "w-[50%]",      // Level 5: Flourishing
                ];
                const widthIdx = tier.level - 1;

                return (
                  <button
                    key={tier.tier}
                    onClick={() => {
                      setSelectedTier(tier);
                    }}
                    className={`${tierWidths[widthIdx]} mx-auto py-3 px-5 cursor-pointer border ${theme.borderRadius} flex justify-between items-center transition-all duration-300 shadow-sm ${
                      isLightMode
                        ? "bg-white hover:bg-stone-50 border-stone-300 text-stone-900 hover:border-stone-400"
                        : `bg-neutral-900/80 hover:bg-neutral-800 ${theme.borderColor} hover:border-white/40 text-gray-300 hover:text-white`
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`font-mono text-[10px] font-black ${theme.accentText}`}>L0{tier.level}</span>
                      <span className={`text-xs tracking-wider uppercase font-bold font-sans ${isLightMode ? "text-stone-900" : "text-white"}`}>{tier.tier}</span>
                      {(tierReflections?.[tier.level] || tier.userReflection) && (
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${
                          isLightMode ? "bg-emerald-100 text-emerald-800 border border-emerald-200" : "bg-emerald-950/70 text-emerald-300 border border-emerald-700/40"
                        }`}>
                          Note ✓
                        </span>
                      )}
                    </div>
                    <Eye className={`w-4 h-4 ${isLightMode ? "text-stone-500 hover:text-stone-900" : "text-gray-500 hover:text-white"} transition-colors`} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-4" />
        </div>
      )}

      {/* House of Needs Tier Impact Analysis Modal (Matches User Design) */}
      <AnimatePresence>
        {selectedTier && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            {/* Backdrop Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTier(null)}
              className={`fixed inset-0 backdrop-blur-md cursor-pointer ${
                isLightMode ? "bg-stone-900/60" : "bg-black/90 backdrop-blur-2xl"
              }`}
            />

            {/* Modal Body Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className={`relative w-full max-w-xl border p-6 sm:p-8 shadow-2xl z-10 flex flex-col justify-between max-h-[90vh] overflow-y-auto no-scrollbar rounded-2xl sm:rounded-3xl my-auto ${
                isLightMode
                  ? "bg-white text-stone-900 border-stone-200/90 shadow-stone-900/15"
                  : `bg-[#131316] text-white border-white/10 shadow-black/80`
              }`}
            >
              {/* Top Header Row */}
              <div className={`flex items-center justify-between gap-3 border-b pb-4 ${isLightMode ? "border-stone-200/80" : "border-white/10"}`}>
                <span className={`text-[11px] font-mono uppercase tracking-wider rounded-full font-bold px-3.5 py-1.5 border ${
                  isLightMode
                    ? "bg-[#F8FAFC] border-stone-300 text-stone-800"
                    : "bg-white/5 border-white/15 text-stone-200"
                }`}>
                  LEVEL {selectedTier.level < 10 ? `0${selectedTier.level}` : selectedTier.level} IMPACT ANALYSIS
                </span>

                <div className="flex items-center gap-3">
                  <span className={`text-xs font-mono font-bold tracking-tight ${isLightMode ? "text-[#D9534F]" : "text-[#FF4D4D]"}`}>
                    {viewedTiers.length >= 5 ? "✓ 5/5 completed" : `✓ ${viewedTiers.length}/5 completed`}
                  </span>
                  
                  <button
                    onClick={() => setSelectedTier(null)}
                    className={`p-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                      isLightMode
                        ? "text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                        : "text-zinc-400 hover:text-white hover:bg-white/10"
                    }`}
                    title="Close"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Title & Category Label Row */}
              <div className="pt-5 pb-3">
                <div className="flex items-baseline justify-between gap-3 flex-wrap">
                  <h3 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${isLightMode ? "text-stone-950" : "text-white"} font-sans`}>
                    {selectedTier.tier} Needs
                  </h3>
                  <span className={`text-[11px] font-mono font-bold border px-3.5 py-1 rounded-full uppercase tracking-wider shrink-0 ${
                    isLightMode
                      ? "bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]"
                      : "bg-amber-950/60 text-amber-300 border-amber-600/40"
                  }`}>
                    {getTierLabel(selectedTier)}
                  </span>
                </div>

                {/* Impact Statement */}
                <p className={`text-sm sm:text-[15px] leading-relaxed font-sans mt-3 font-normal ${
                  isLightMode ? "text-stone-800" : "text-zinc-200"
                }`}>
                  {selectedTier.impact || getTierDefaultImpact(selectedTier)}
                </p>
              </div>

              {/* 1. Critical Example (Historical & Real-World Precedent) */}
              <div className={`p-4 rounded-2xl border my-2 transition-all ${
                isLightMode
                  ? "bg-amber-50/70 border-amber-200/90 text-stone-900"
                  : "bg-amber-950/20 border-amber-600/30 text-amber-100"
              }`}>
                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 mb-1.5">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider">
                    CRITICAL EXAMPLE · PRECEDENT
                  </span>
                </div>
                <p className={`text-xs sm:text-[13px] leading-relaxed font-sans ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-200 font-light"}`}>
                  {getTierCriticalExample(selectedTier)}
                </p>
              </div>

              {/* 2. Critical Commentary & Counter-Perspective */}
              <div className={`p-4 rounded-2xl border my-2 transition-all ${
                isLightMode
                  ? "bg-purple-50/70 border-purple-200/90 text-stone-900"
                  : "bg-purple-950/20 border-purple-800/30 text-purple-100"
              }`}>
                <div className="flex items-center gap-2 text-purple-800 dark:text-purple-300 mb-1.5">
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider">
                    CRITICAL COMMENTARY & COUNTER-PERSPECTIVE
                  </span>
                </div>
                <p className={`text-xs sm:text-[13px] leading-relaxed font-sans mb-3 ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-200 font-light"}`}>
                  {getTierCriticalCommentary(selectedTier)}
                </p>
                <div className={`pt-2.5 border-t text-[11px] font-mono leading-relaxed space-y-1.5 ${isLightMode ? "border-purple-200/80 text-stone-700" : "border-purple-800/40 text-zinc-300"}`}>
                  <p><span className={`font-bold ${isLightMode ? "text-stone-900" : "text-white"}`}>Unstated Assumption:</span> {getTierSystemicAssumptions(selectedTier)}</p>
                  <p><span className={`font-bold ${isLightMode ? "text-stone-900" : "text-white"}`}>Counter-Perspective:</span> {getTierCounterPerspective(selectedTier)}</p>
                </div>
              </div>

              {/* 3 Core Impact Action Cards: LEVER, METRIC, BARRIER */}
              <div className="space-y-3 my-2">
                {/* 1. LEVER Card */}
                <div className={`p-4 rounded-2xl border flex items-center gap-3.5 transition-all ${
                  isLightMode
                    ? "bg-[#F0FDF4] border-[#86EFAC] text-stone-900"
                    : "bg-[#064E3B]/25 border-[#059669]/50 text-emerald-100"
                }`}>
                  <span className="font-mono text-xs font-bold tracking-wider px-2.5 py-1 rounded-md bg-[#A7F3D0] text-[#065F46] shrink-0 uppercase">
                    LEVER
                  </span>
                  <span className="font-mono text-xs sm:text-[13px] font-semibold text-stone-900 dark:text-emerald-50 leading-snug">
                    {getTierLever(selectedTier)}
                  </span>
                </div>

                {/* 2. METRIC Card */}
                <div className={`p-4 rounded-2xl border flex items-center gap-3.5 transition-all ${
                  isLightMode
                    ? "bg-[#F0F9FF] border-[#7DD3FC] text-stone-900"
                    : "bg-[#0C4A6E]/25 border-[#0284C7]/50 text-sky-100"
                }`}>
                  <span className="font-mono text-xs font-bold tracking-wider px-2.5 py-1 rounded-md bg-[#BAE6FD] text-[#0369A1] shrink-0 uppercase">
                    METRIC
                  </span>
                  <span className="font-mono text-xs sm:text-[13px] font-semibold text-stone-900 dark:text-sky-50 leading-snug">
                    {getTierMetric(selectedTier)}
                  </span>
                </div>

                {/* 3. BARRIER Card */}
                <div className={`p-4 rounded-2xl border flex items-center gap-3.5 transition-all ${
                  isLightMode
                    ? "bg-[#FFF1F2] border-[#FCA5A5] text-stone-900"
                    : "bg-[#881337]/25 border-[#E11D48]/50 text-rose-100"
                }`}>
                  <span className="font-mono text-xs font-bold tracking-wider px-2.5 py-1 rounded-md bg-[#FECDD3] text-[#9F1239] shrink-0 uppercase">
                    BARRIER
                  </span>
                  <span className="font-mono text-xs sm:text-[13px] font-semibold text-stone-900 dark:text-rose-50 leading-snug">
                    {getTierBarrier(selectedTier)}
                  </span>
                </div>
              </div>

              {/* Academic Inquiry Card */}
              <div className={`p-4 sm:p-5 rounded-2xl border my-2 ${
                isLightMode
                  ? "bg-[#F8FAFC] border-stone-200/90 text-stone-800"
                  : "bg-white/[0.03] border-white/10 text-zinc-300"
              }`}>
                <div className="flex items-center gap-2 text-[#0284C7] dark:text-[#38BDF8] mb-1.5">
                  <Heart className="w-4 h-4 fill-current" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider">
                    ACADEMIC INQUIRY
                  </span>
                </div>
                <p className={`text-xs sm:text-sm italic font-sans leading-relaxed ${isLightMode ? "text-stone-700" : "text-zinc-300"}`}>
                  "{selectedTier.citation || 'Artificial moral and legal personhood'}"
                </p>
              </div>

              {/* Bottom Footer Controls: < Previous | DONE | Next > */}
              <div className={`flex justify-between items-center gap-3 border-t pt-5 mt-3 ${isLightMode ? "border-stone-200/80" : "border-white/10"}`}>
                <button
                  onClick={handlePrevious}
                  className={`flex items-center gap-1.5 text-xs sm:text-sm font-mono font-medium px-4 sm:px-5 py-2 sm:py-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                    isLightMode
                      ? "bg-[#F1F3F5] text-stone-700 hover:bg-[#E9ECEF]"
                      : "bg-white/10 hover:bg-white/15 text-stone-200"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>

                <button
                  onClick={() => setSelectedTier(null)}
                  className={`px-7 sm:px-9 py-2.5 text-xs sm:text-sm font-mono font-extrabold tracking-wider uppercase cursor-pointer transition-all duration-200 shadow-sm ${
                    isLightMode
                      ? "bg-[#18181B] text-white hover:bg-black rounded-sm"
                      : "bg-white text-black hover:bg-neutral-200 rounded-sm"
                  }`}
                >
                  DONE
                </button>

                <button
                  onClick={handleNext}
                  className={`flex items-center gap-1.5 text-xs sm:text-sm font-mono font-medium px-4 sm:px-5 py-2 sm:py-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                    isLightMode
                      ? "bg-[#F1F3F5] text-stone-700 hover:bg-[#E9ECEF]"
                      : "bg-white/10 hover:bg-white/15 text-stone-200"
                  }`}
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Explanation Popup Modal before House of Needs Detail Overlay */}
      <AnimatePresence>
        {showExplainModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setShowExplainModal(false);
                setPendingTier(null);
              }}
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
                isLightMode
                  ? "bg-white text-stone-900 border-stone-300 shadow-stone-900/20"
                  : `bg-neutral-950 text-white ${theme.borderColor}`
              }`}
            >
              <button
                onClick={() => {
                  setShowExplainModal(false);
                  setPendingTier(null);
                }}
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
                    EXPLAINER // THE STACK of NEEDS
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className={`text-2xl font-bold tracking-tight ${isLightMode ? "text-stone-900" : "text-white"} ${theme.fontDisplay}`}>
                    The House of Needs
                  </h3>
                  <p className={`font-mono text-[10px] uppercase tracking-widest font-bold ${isLightMode ? "text-stone-600" : "text-zinc-500"}`}>
                    Checking Our True Human Pillars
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
                      We check how your idea touches basic survival needs (like food and water) all the way up to happy, creative growth.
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
                      We must make sure that our quick choices protect basic safety and human rights, keeping our world safe for the future.
                    </p>
                  </div>
                </div>

                <div className={`border-t pt-4 ${isLightMode ? "border-stone-200" : "border-white/5"}`}>
                  <button
                    onClick={() => {
                      setShowExplainModal(false);
                      if (pendingTier) {
                        setSelectedTier(pendingTier);
                        setPendingTier(null);
                      }
                    }}
                    className={`w-full py-3.5 text-xs font-display font-black tracking-widest uppercase transition-all duration-200 cursor-pointer text-center ${
                      isLightMode
                        ? "bg-stone-900 text-white hover:bg-stone-800 shadow-md"
                        : "bg-white text-black hover:bg-neutral-200"
                    } ${theme.borderRadius}`}
                  >
                    Proceed to Needs Tiers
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
