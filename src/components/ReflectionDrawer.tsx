import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ArrowRight,
  Sparkles,
  RotateCcw,
  Database,
  Trash2,
  CheckCircle2
} from "lucide-react";
import {
  POVData,
  PaperSource,
} from "../types";
import { MyopiaTheme } from "../lib/themes";
import { useAppTheme } from "../context/ThemeContext";
import {
  loadPromptCache,
  savePromptCache,
  clearPromptCache,
  ReflectionDraft
} from "../lib/reflectionStorage";

interface ReflectionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  idea: string;
  currentPOV?: POVData;
  papers?: PaperSource[];
  theme?: MyopiaTheme;
  tierReflections?: Record<number, string>;
  onSaveTierReflection?: (level: number, note: string) => void;
  recalibrationResult?: unknown;
  onRecalibrationCalculated?: (result: unknown) => void;
  onRecalibrationComplete?: (result: unknown) => void;
  isRecalibratedApplied?: boolean;
  onToggleApplyRecalibration?: (apply: boolean) => void;
  sessionId?: string | null;
  userEmail?: string | null;
  onRedoWithReformedPrompt?: (reformedPrompt: string) => void;
}

export default function ReflectionDrawer({
  isOpen,
  onClose,
  idea,
  theme,
  onRedoWithReformedPrompt
}: ReflectionDrawerProps) {
  const { isLightMode: globalLightMode } = useAppTheme();
  const isLightMode = theme ? Boolean(theme.isLightMode) : globalLightMode;

  // The 4 Open-Ended Questions & Reformed Prompt Canvas State
  const [systemicHumility, setSystemicHumility] = useState("");
  const [riskAllocation, setRiskAllocation] = useState("");
  const [thresholdsIndicators, setThresholdsIndicators] = useState("");
  const [governanceControls, setGovernanceControls] = useState("");
  const [reformedPrompt, setReformedPrompt] = useState(idea || "");

  // Autosave Status State
  const [autosaveStatus, setAutosaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [lastSavedTimestamp, setLastSavedTimestamp] = useState<string | null>(null);

  // Refs for debouncing
  const isInitializedRef = useRef(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Current draft bundle
  const currentDraft: ReflectionDraft = useMemo(() => ({
    systemicHumility,
    riskAllocation,
    thresholdsIndicators,
    governanceControls,
    reformedPrompt: reformedPrompt.trim() || idea
  }), [systemicHumility, riskAllocation, thresholdsIndicators, governanceControls, reformedPrompt, idea]);

  // Load from cache whenever the prompt (idea) changes or drawer mounts
  useEffect(() => {
    if (!idea) return;

    isInitializedRef.current = false;
    const cachedData = loadPromptCache(idea);

    if (cachedData) {
      setSystemicHumility(cachedData.draft.systemicHumility || "");
      setRiskAllocation(cachedData.draft.riskAllocation || "");
      setThresholdsIndicators(cachedData.draft.thresholdsIndicators || "");
      setGovernanceControls(cachedData.draft.governanceControls || "");
      setReformedPrompt(cachedData.draft.reformedPrompt || idea);
      setLastSavedTimestamp(cachedData.lastAutosavedAt);
      setAutosaveStatus("saved");
    } else {
      setSystemicHumility("");
      setRiskAllocation("");
      setThresholdsIndicators("");
      setGovernanceControls("");
      setReformedPrompt(idea);
      const initialDraft: ReflectionDraft = {
        systemicHumility: "",
        riskAllocation: "",
        thresholdsIndicators: "",
        governanceControls: "",
        reformedPrompt: idea
      };
      savePromptCache(idea, initialDraft);
      setLastSavedTimestamp(new Date().toISOString());
      setAutosaveStatus("saved");
    }

    setTimeout(() => {
      isInitializedRef.current = true;
    }, 120);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [idea]);

  // CONTINUOUS AUTOSAVE EFFECT:
  // Automatically persists changes to localStorage using the prompt as ID
  useEffect(() => {
    if (!isInitializedRef.current || !idea) return;

    setAutosaveStatus("saving");

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      const saved = savePromptCache(idea, currentDraft);
      setLastSavedTimestamp(saved.lastAutosavedAt);
      setAutosaveStatus("saved");
    }, 350);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [
    systemicHumility,
    riskAllocation,
    thresholdsIndicators,
    governanceControls,
    reformedPrompt,
    idea,
    currentDraft
  ]);

  // Weave draft prompt from the 4 question answers
  const handleSynthesizeDraftPrompt = () => {
    const parts: string[] = [];
    parts.push(idea.trim());
    if (governanceControls.trim()) {
      parts.push(`under the governance constraint that ${governanceControls.trim()}`);
    }
    if (systemicHumility.trim()) {
      parts.push(`with operational resilience accounting for ${systemicHumility.trim()}`);
    }
    if (riskAllocation.trim()) {
      parts.push(`while actively shielding and compensating ${riskAllocation.trim()}`);
    }
    if (thresholdsIndicators.trim()) {
      parts.push(`subject to automatic cessation or public review if ${thresholdsIndicators.trim()}`);
    }

    const synthesized = parts.join(", ");
    setReformedPrompt(synthesized);
  };

  // Reset reformed prompt back to original proposal
  const handleResetToOriginal = () => {
    setReformedPrompt(idea);
  };

  // Clear answers back to empty for this prompt
  const handleClearAnswers = () => {
    if (window.confirm("Clear all reflection answers and reset to original prompt?")) {
      clearPromptCache(idea);
      setSystemicHumility("");
      setRiskAllocation("");
      setThresholdsIndicators("");
      setGovernanceControls("");
      setReformedPrompt(idea);
      setLastSavedTimestamp(new Date().toISOString());
    }
  };

  // Trigger re-audit with the reformed prompt
  const handleRedoAudit = () => {
    const promptToSend = reformedPrompt.trim() || idea;
    // Persist latest state
    savePromptCache(idea, {
      systemicHumility,
      riskAllocation,
      thresholdsIndicators,
      governanceControls,
      reformedPrompt: promptToSend
    });

    if (onRedoWithReformedPrompt) {
      onRedoWithReformedPrompt(promptToSend);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
        />

        {/* Drawer Panel */}
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 28, stiffness: 240 }}
          className={`relative z-10 w-full max-w-2xl h-full flex flex-col shadow-2xl border-l transition-colors duration-200 ${
            isLightMode
              ? "bg-[#FAF8F5] text-stone-900 border-stone-200"
              : "bg-[#0A0A0A] text-zinc-100 border-white/10"
          }`}
        >
          {/* Header */}
          <div className={`p-5 sm:p-6 border-b shrink-0 ${
            isLightMode ? "border-stone-200 bg-[#F4F0EA]" : "border-white/10 bg-[#121212]"
          }`}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-emerald-600 dark:text-emerald-400">
                    Reflect & Redo
                  </span>
                  {/* Subtle Autosave Indicator Badge */}
                  <div
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                    title={`Autosaved into browser cache with prompt as ID: "${idea}"`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      autosaveStatus === "saving" ? "bg-amber-500 animate-ping" : "bg-emerald-500"
                    }`} />
                    <span>
                      {autosaveStatus === "saving" ? "Autosaving..." : "Autosaved to cache"}
                    </span>
                  </div>
                </div>
                <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight mt-0.5">
                  The 4 Questions & Prompt Canvas
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-stone-500 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white cursor-pointer"
                title="Close Drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Prompt ID Pill */}
            <div className={`mt-3 p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
              isLightMode ? "bg-white/90 border-stone-200 text-stone-700" : "bg-black/50 border-white/10 text-zinc-300"
            }`}>
              <div className="flex items-start gap-2 overflow-hidden">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 flex items-center gap-1">
                  <Database className="w-3 h-3" />
                  Prompt ID:
                </span>
                <p className="font-serif italic truncate" title={idea}>
                  "{idea}"
                </p>
              </div>
              <span className="text-[10px] font-mono text-stone-400 dark:text-zinc-500 shrink-0">
                {lastSavedTimestamp ? new Date(lastSavedTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : "Live"}
              </span>
            </div>
          </div>

          {/* Main Body Content: The 4 Questions + Reformed Prompt */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
            {/* 1. Systemic Humility */}
            <div className={`p-4 rounded-2xl border transition-all ${
              isLightMode ? "bg-white border-stone-200 shadow-sm" : "bg-neutral-900/60 border-white/10"
            }`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-mono uppercase tracking-widest font-black text-amber-600 dark:text-amber-400">
                  01 / Systemic Humility
                </span>
                <span className="text-[10px] font-mono text-stone-400 dark:text-zinc-500">
                  One-liner input
                </span>
              </div>
              <label className="block text-sm font-serif italic text-stone-900 dark:text-zinc-100 mb-2.5">
                “Where might your original assumptions break down when faced with real-world complexity?”
              </label>
              <input
                type="text"
                value={systemicHumility}
                onChange={(e) => setSystemicHumility(e.target.value)}
                placeholder="e.g., Assumes reliable municipal power grid, voluntary compliance, and non-adversarial user incentives..."
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-sans focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all ${
                  isLightMode
                    ? "bg-stone-50 border-stone-200 text-stone-900 placeholder:text-stone-400"
                    : "bg-black/60 border-white/15 text-white placeholder:text-zinc-600"
                }`}
              />
            </div>

            {/* 2. Risk & Impact Allocation */}
            <div className={`p-4 rounded-2xl border transition-all ${
              isLightMode ? "bg-white border-stone-200 shadow-sm" : "bg-neutral-900/60 border-white/10"
            }`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-mono uppercase tracking-widest font-black text-rose-600 dark:text-rose-400">
                  02 / Risk & Impact Allocation
                </span>
                <span className="text-[10px] font-mono text-stone-400 dark:text-zinc-500">
                  One-liner input
                </span>
              </div>
              <label className="block text-sm font-serif italic text-stone-900 dark:text-zinc-100 mb-2.5">
                “Who or what is most exposed to the secondary consequences of this intervention?”
              </label>
              <input
                type="text"
                value={riskAllocation}
                onChange={(e) => setRiskAllocation(e.target.value)}
                placeholder="e.g., Unbanked gig workers, non-English speaking households, and downstream municipal wetlands..."
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-sans focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all ${
                  isLightMode
                    ? "bg-stone-50 border-stone-200 text-stone-900 placeholder:text-stone-400"
                    : "bg-black/60 border-white/15 text-white placeholder:text-zinc-600"
                }`}
              />
            </div>

            {/* 3. Thresholds & Indicators */}
            <div className={`p-4 rounded-2xl border transition-all ${
              isLightMode ? "bg-white border-stone-200 shadow-sm" : "bg-neutral-900/60 border-white/10"
            }`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-mono uppercase tracking-widest font-black text-cyan-600 dark:text-cyan-400">
                  03 / Thresholds & Indicators
                </span>
                <span className="text-[10px] font-mono text-stone-400 dark:text-zinc-500">
                  One-liner input
                </span>
              </div>
              <label className="block text-sm font-serif italic text-stone-900 dark:text-zinc-100 mb-2.5">
                “What signal or condition would indicate this intervention is failing or causing harm?”
              </label>
              <input
                type="text"
                value={thresholdsIndicators}
                onChange={(e) => setThresholdsIndicators(e.target.value)}
                placeholder="e.g., Disproportionate denial rates exceeding 15% in vulnerable postcodes or persistent groundwater drawdown..."
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-sans focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all ${
                  isLightMode
                    ? "bg-stone-50 border-stone-200 text-stone-900 placeholder:text-stone-400"
                    : "bg-black/60 border-white/15 text-white placeholder:text-zinc-600"
                }`}
              />
            </div>

            {/* 4. Governance & Controls */}
            <div className={`p-4 rounded-2xl border transition-all ${
              isLightMode ? "bg-white border-stone-200 shadow-sm" : "bg-neutral-900/60 border-white/10"
            }`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-mono uppercase tracking-widest font-black text-emerald-600 dark:text-emerald-400">
                  04 / Governance & Controls
                </span>
                <span className="text-[10px] font-mono text-stone-400 dark:text-zinc-500">
                  One-liner input
                </span>
              </div>
              <label className="block text-sm font-serif italic text-stone-900 dark:text-zinc-100 mb-2.5">
                “What safeguards, overrides, or constraints should govern this deployment?”
              </label>
              <input
                type="text"
                value={governanceControls}
                onChange={(e) => setGovernanceControls(e.target.value)}
                placeholder="e.g., Mandatory human-in-the-loop review within 48h, quarterly multi-stakeholder audits, and statutory right of appeal..."
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-sans focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all ${
                  isLightMode
                    ? "bg-stone-50 border-stone-200 text-stone-900 placeholder:text-stone-400"
                    : "bg-black/60 border-white/15 text-white placeholder:text-zinc-600"
                }`}
              />
            </div>

            {/* 5. Reformed Prompt Construction */}
            <div className={`p-5 rounded-2xl border transition-all ${
              isLightMode
                ? "bg-emerald-50/40 border-emerald-300 shadow-sm"
                : "bg-emerald-950/20 border-emerald-500/30"
            }`}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-mono uppercase tracking-widest font-black text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  05 / Reformed Prompt Construction
                </span>
                <div className="flex items-center gap-1.5 text-xs font-mono">
                  <button
                    onClick={handleSynthesizeDraftPrompt}
                    className="px-2 py-1 rounded bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 border border-emerald-600/30 transition-all cursor-pointer text-[10px] font-bold flex items-center gap-1"
                    title="Auto-compose reformed prompt by weaving the 4 answers above into your original proposal"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-500" />
                    Weave Draft from Answers
                  </button>
                  <button
                    onClick={handleResetToOriginal}
                    className="px-2 py-1 rounded bg-stone-200 dark:bg-white/10 hover:bg-stone-300 dark:hover:bg-white/20 text-stone-700 dark:text-zinc-300 transition-all cursor-pointer text-[10px] flex items-center gap-1"
                    title="Reset to original proposal"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                </div>
              </div>

              <label className="block text-sm font-serif italic text-stone-900 dark:text-zinc-100 mb-2.5">
                “Rewrite your prompt incorporating the constraints and safeguards identified above:”
              </label>

              <textarea
                rows={5}
                value={reformedPrompt}
                onChange={(e) => setReformedPrompt(e.target.value)}
                placeholder="Write your calibrated, safeguarded prompt here..."
                className={`w-full p-3.5 rounded-xl border text-xs sm:text-sm font-sans leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-y ${
                  isLightMode
                    ? "bg-white border-emerald-200 text-stone-900 placeholder:text-stone-400"
                    : "bg-black/80 border-emerald-500/40 text-white placeholder:text-zinc-600"
                }`}
              />
              <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-stone-500 dark:text-zinc-400">
                <span>Auto-saved to cache under this prompt ID.</span>
                <span>{reformedPrompt.length} chars</span>
              </div>
            </div>
          </div>

          {/* Footer Action Bar */}
          <div className={`p-4 sm:p-5 border-t shrink-0 flex flex-wrap items-center justify-between gap-3 ${
            isLightMode ? "border-stone-200 bg-[#F4F0EA]" : "border-white/10 bg-[#121212]"
          }`}>
            {/* Live Autosave Status pill & Clear draft button */}
            <div className="flex items-center gap-3 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${
                  autosaveStatus === "saving" ? "bg-amber-500 animate-ping" : "bg-emerald-500"
                }`} />
                <span className="text-stone-700 dark:text-zinc-300 font-bold flex items-center gap-1">
                  {autosaveStatus === "saving" ? "Autosaving..." : "Draft cached"}
                </span>
              </div>
              <button
                onClick={handleClearAnswers}
                className="text-[11px] text-stone-400 hover:text-rose-500 transition-colors flex items-center gap-1 cursor-pointer"
                title="Clear reflection answers for this prompt"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>

            {/* Actions: Cancel & Redo Audit with Reformed Prompt */}
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className={`px-3.5 py-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer ${
                  isLightMode
                    ? "bg-white hover:bg-stone-50 border-stone-200 text-stone-700"
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-zinc-300"
                }`}
              >
                Close
              </button>

              {onRedoWithReformedPrompt && (
                <button
                  onClick={handleRedoAudit}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold flex items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
                  title="Restart systemic audit with this reformed prompt"
                >
                  <span>Redo Audit with Reformed Prompt</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
