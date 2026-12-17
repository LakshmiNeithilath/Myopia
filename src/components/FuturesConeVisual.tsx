import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FuturesConeData } from "../types";
import { MyopiaTheme } from "../lib/themes";
import { Compass, Sparkles, AlertTriangle, Zap, Clock, ShieldCheck, ChevronRight, X } from "lucide-react";

interface FuturesConeVisualProps {
  data?: FuturesConeData;
  theme: MyopiaTheme;
  povStance?: string;
  onModalToggle?: (open: boolean) => void;
}

export default function FuturesConeVisual({ data, theme, povStance, onModalToggle }: FuturesConeVisualProps) {
  const isLightMode = Boolean(theme.isLightMode);
  const [selectedHorizon, setSelectedHorizon] = useState<"probable" | "plausible" | "possible" | "wildcard">("probable");

  // Fallback defaults if still compiling
  const cone: FuturesConeData = data || {
    probable: {
      title: "Path-Dependent Institutional Lock-in",
      timeframe: "5–15 Years",
      likelihood: "High (75–85%)",
      narrative: "Initial efficiency optimizations solidify proprietary technical architectures. Municipal operators and consumers accept automated baselines, establishing path-dependency that restricts future governance alternatives."
    },
    plausible: {
      title: "Intergenerational Regulatory Compact",
      timeframe: "15–30 Years",
      triggerCondition: "Public referendum mandating 50-year legacy testing before statewide infrastructure deployment",
      narrative: "Legislatures establish permanent descendant ombudsmen with statutory veto power over technological architectures that impose irreversible ecological or capital debts."
    },
    possible: {
      title: "Decentralized Commons Sovereign Architecture",
      timeframe: "30–60 Years",
      keyUncertainty: "Civic trust in municipal institutions vs. privatized algorithmic monopolies",
      narrative: "Neighborhood-scale cooperative protocols replace centralized platforms, providing community-governed maintenance, repairability, and shared public dividend models."
    },
    wildcard: {
      title: "Black Swan: Cascading Infrastructure Fracture",
      timeframe: "Abrupt (1–5 Years post-deployment)",
      systemicShock: "Simultaneous compound extreme climate event and proprietary vendor insolvency",
      narrative: "A severe regional climate shock disables primary cooling grids while the vendor holding sole software maintenance rights abruptly files for liquidation, leaving vital municipal operations stranded with zero manual analog overrides."
    }
  };

  const horizons: Array<{
    id: "probable" | "plausible" | "possible" | "wildcard";
    label: string;
    coneBand: string;
    color: string;
    borderColor: string;
    accentColor: string;
    details: any;
  }> = [
    {
      id: "probable",
      label: "Probable Baseline",
      coneBand: "Inner Core Cone (Current Trajectory)",
      color: isLightMode ? "bg-sky-50" : "bg-sky-950/30",
      borderColor: isLightMode ? "border-sky-300" : "border-sky-500/40",
      accentColor: "text-sky-600 dark:text-sky-400",
      details: cone.probable
    },
    {
      id: "plausible",
      label: "Plausible Horizon",
      coneBand: "Mid Expansion Arc (Conditional Shift)",
      color: isLightMode ? "bg-emerald-50" : "bg-emerald-950/30",
      borderColor: isLightMode ? "border-emerald-300" : "border-emerald-500/40",
      accentColor: "text-emerald-600 dark:text-emerald-400",
      details: cone.plausible
    },
    {
      id: "possible",
      label: "Possible Frontier",
      coneBand: "Outer Speculative Arc (Systemic Transformation)",
      color: isLightMode ? "bg-amber-50" : "bg-amber-950/30",
      borderColor: isLightMode ? "border-amber-300" : "border-amber-500/40",
      accentColor: "text-amber-600 dark:text-amber-400",
      details: cone.possible
    },
    {
      id: "wildcard",
      label: "Wildcard (Black Swan)",
      coneBand: "High-Impact Asymmetric Risk",
      color: isLightMode ? "bg-rose-50" : "bg-rose-950/30",
      borderColor: isLightMode ? "border-rose-300" : "border-rose-500/40",
      accentColor: "text-rose-600 dark:text-rose-400",
      details: cone.wildcard
    }
  ];

  const activeHorizonData = horizons.find((h) => h.id === selectedHorizon) || horizons[0];

  return (
    <div className={`relative w-full min-h-[100vh] flex flex-col justify-between p-6 md:p-12 overflow-y-auto transition-all duration-700 ${theme.bgColor} ${theme.fontSans}`}>
      
      {/* Header Container */}
      <div className="max-w-6xl mx-auto w-full pt-16 sm:pt-12 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-6 border-stone-200 dark:border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[10px] tracking-widest uppercase font-mono font-bold flex items-center gap-1.5 ${theme.accentText}`}>
                <Compass className="w-3.5 h-3.5" /> Model V · Speculative Horizon Scanning
              </span>
            </div>
            <h2 className={`text-3xl md:text-5xl font-black tracking-tight ${isLightMode ? "text-stone-900" : "text-white"} ${theme.fontDisplay}`}>
              Futures Cone Speculation
            </h2>
            {povStance && (
              <p className={`text-xs md:text-sm italic font-mono max-w-2xl leading-relaxed mt-2 pl-3 border-l-2 ${
                isLightMode ? "text-stone-700 border-stone-300 font-medium" : "text-gray-400 border-white/10"
              }`}>
                "{povStance}"
              </p>
            )}
          </div>

          <div className={`p-4 rounded-2xl border max-w-sm ${
            isLightMode ? "bg-white border-stone-300 shadow-sm" : "bg-neutral-900/80 border-white/10"
          }`}>
            <span className={`text-[9px] font-mono uppercase tracking-widest block font-extrabold mb-1 ${theme.accentText}`}>
              Foresight Philosophy:
            </span>
            <p className={`text-xs font-semibold leading-relaxed ${isLightMode ? "text-stone-800" : "text-zinc-200"}`}>
              The future is not a single path, but expanding probability cones. We map probable lock-ins against systemic black swans.
            </p>
          </div>
        </div>

        {/* Conical Horizon Selector Tabs */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {horizons.map((h) => {
            const isSelected = h.id === selectedHorizon;
            return (
              <button
                key={h.id}
                onClick={() => setSelectedHorizon(h.id)}
                className={`p-4 rounded-2xl border transition-all duration-300 text-left cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? isLightMode
                      ? "bg-white border-stone-900 shadow-lg ring-2 ring-stone-900/10"
                      : "bg-white/10 border-white text-white ring-2 ring-white/20"
                    : isLightMode
                    ? "bg-stone-50/80 border-stone-200 text-stone-600 hover:bg-stone-100"
                    : "bg-neutral-950 border-white/5 text-zinc-400 hover:bg-white/5"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between w-full mb-1.5">
                    <span className={`text-[10px] font-mono font-bold uppercase ${h.accentColor}`}>
                      {h.details.timeframe}
                    </span>
                    {h.id === "wildcard" ? (
                      <Zap className="w-3.5 h-3.5 text-rose-500" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 opacity-60" />
                    )}
                  </div>
                  <h3 className={`font-display font-bold text-sm leading-snug ${
                    isSelected ? (isLightMode ? "text-stone-900 font-black" : "text-white") : ""
                  }`}>
                    {h.label}
                  </h3>
                </div>
                <span className="text-[9.5px] font-mono opacity-60 mt-2 truncate">
                  {h.coneBand}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Speculative Horizon Visual Container */}
      <div className="max-w-6xl mx-auto w-full flex-1 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left: Interactive Futures Cone Diagram */}
          <div className={`lg:col-span-5 p-6 rounded-3xl border flex flex-col justify-between ${
            isLightMode ? "bg-white border-stone-300 shadow-sm" : "bg-neutral-900/80 border-white/10"
          }`}>
            <span className="text-[10px] font-mono uppercase tracking-widest font-extrabold text-stone-500 mb-4 block">
              Conical Trajectory Geometry
            </span>

            {/* Custom SVG Cone Diagram */}
            <div className="relative w-full aspect-square max-h-[320px] flex items-center justify-center">
              <svg viewBox="0 0 300 300" className="w-full h-full">
                <defs>
                  <linearGradient id="coneGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#00FFAA" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#FF4D4D" stopOpacity="0.2" />
                  </linearGradient>
                </defs>

                {/* Origin Point (Present Day) */}
                <circle cx="30" cy="150" r="6" className={isLightMode ? "fill-stone-900" : "fill-white"} />
                <text x="30" y="175" textAnchor="middle" className="text-[9px] font-mono fill-current opacity-70">
                  PRESENT
                </text>

                {/* Cone Outlines */}
                {/* 1. Wildcard / Possible Outer Arc */}
                <path
                  d="M 30 150 L 270 30 A 150 150 0 0 1 270 270 Z"
                  className={`transition-colors cursor-pointer ${
                    selectedHorizon === "wildcard" || selectedHorizon === "possible"
                      ? isLightMode ? "fill-rose-500/15 stroke-rose-500" : "fill-rose-500/20 stroke-rose-400"
                      : isLightMode ? "fill-stone-100/50 stroke-stone-300" : "fill-white/5 stroke-white/10"
                  }`}
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  onClick={() => setSelectedHorizon("wildcard")}
                />

                {/* 2. Plausible Mid Arc */}
                <path
                  d="M 30 150 L 250 70 A 110 110 0 0 1 250 230 Z"
                  className={`transition-colors cursor-pointer ${
                    selectedHorizon === "plausible"
                      ? isLightMode ? "fill-emerald-500/20 stroke-emerald-600" : "fill-emerald-500/25 stroke-emerald-400"
                      : isLightMode ? "fill-stone-200/40 stroke-stone-300" : "fill-white/5 stroke-white/10"
                  }`}
                  strokeWidth="1.5"
                  onClick={() => setSelectedHorizon("plausible")}
                />

                {/* 3. Probable Core Beam */}
                <path
                  d="M 30 150 L 230 115 A 60 60 0 0 1 230 185 Z"
                  className={`transition-colors cursor-pointer ${
                    selectedHorizon === "probable"
                      ? isLightMode ? "fill-sky-500/30 stroke-sky-600" : "fill-sky-500/35 stroke-sky-400"
                      : isLightMode ? "fill-stone-300/40 stroke-stone-300" : "fill-white/10 stroke-white/20"
                  }`}
                  strokeWidth="2"
                  onClick={() => setSelectedHorizon("probable")}
                />

                {/* Labels in SVG */}
                <text x="210" y="153" textAnchor="middle" className="text-[8.5px] font-mono font-bold fill-current">
                  PROBABLE
                </text>
                <text x="245" y="95" textAnchor="middle" className="text-[8px] font-mono fill-current opacity-80">
                  PLAUSIBLE
                </text>
                <text x="265" y="50" textAnchor="middle" className="text-[7.5px] font-mono fill-rose-500 font-bold">
                  WILDCARD
                </text>
              </svg>
            </div>

            <div className="border-t pt-3 border-stone-200 dark:border-white/10 flex items-center justify-between text-[10px] font-mono">
              <span className="text-stone-500">Selected Arc:</span>
              <span className={`font-bold uppercase ${activeHorizonData.accentColor}`}>
                {activeHorizonData.coneBand}
              </span>
            </div>
          </div>

          {/* Right: Detailed Scenario Deep Dive */}
          <div className={`lg:col-span-7 p-6 sm:p-8 rounded-3xl border flex flex-col justify-between ${
            activeHorizonData.color
          } ${activeHorizonData.borderColor}`}>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className={`text-[10px] font-mono uppercase tracking-widest font-black px-3 py-1 rounded-full border ${
                  isLightMode ? "bg-white border-stone-300" : "bg-black/40 border-white/10"
                } ${activeHorizonData.accentColor}`}>
                  {activeHorizonData.label} · {activeHorizonData.details.timeframe}
                </span>

                {activeHorizonData.details.likelihood && (
                  <span className="text-[10.5px] font-mono font-bold text-stone-600 dark:text-zinc-300">
                    Likelihood: <strong className="text-stone-900 dark:text-white">{activeHorizonData.details.likelihood}</strong>
                  </span>
                )}
              </div>

              <h3 className={`text-2xl sm:text-3xl font-display font-black tracking-tight mb-4 ${
                isLightMode ? "text-stone-900" : "text-white"
              }`}>
                {activeHorizonData.details.title}
              </h3>

              <p className={`text-sm sm:text-base leading-relaxed mb-6 ${
                isLightMode ? "text-stone-800 font-medium" : "text-zinc-200"
              }`}>
                {activeHorizonData.details.narrative}
              </p>
            </div>

            {/* Contextual Box depending on horizon type */}
            <div className="space-y-3 pt-4 border-t border-stone-300/60 dark:border-white/10">
              {activeHorizonData.details.triggerCondition && (
                <div className={`p-4 rounded-2xl border ${
                  isLightMode ? "bg-white/80 border-emerald-300 text-emerald-950" : "bg-black/50 border-emerald-500/30 text-emerald-300"
                }`}>
                  <span className="text-[10px] font-mono uppercase tracking-widest font-bold block mb-1">
                    ✦ Catalyst / Policy Trigger Condition:
                  </span>
                  <p className="text-xs font-semibold leading-relaxed">
                    {activeHorizonData.details.triggerCondition}
                  </p>
                </div>
              )}

              {activeHorizonData.details.keyUncertainty && (
                <div className={`p-4 rounded-2xl border ${
                  isLightMode ? "bg-white/80 border-amber-300 text-amber-950" : "bg-black/50 border-amber-500/30 text-amber-300"
                }`}>
                  <span className="text-[10px] font-mono uppercase tracking-widest font-bold block mb-1">
                    ✦ Critical Strategic Uncertainty:
                  </span>
                  <p className="text-xs font-semibold leading-relaxed">
                    {activeHorizonData.details.keyUncertainty}
                  </p>
                </div>
              )}

              {activeHorizonData.details.systemicShock && (
                <div className={`p-4 rounded-2xl border ${
                  isLightMode ? "bg-white/80 border-rose-300 text-rose-950" : "bg-black/50 border-rose-500/30 text-rose-300"
                }`}>
                  <div className="flex items-center gap-1.5 mb-1 text-rose-600">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span className="text-[10px] font-mono uppercase tracking-widest font-bold">
                      Compound Systemic Shock Trigger:
                    </span>
                  </div>
                  <p className="text-xs font-semibold leading-relaxed">
                    {activeHorizonData.details.systemicShock}
                  </p>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}
