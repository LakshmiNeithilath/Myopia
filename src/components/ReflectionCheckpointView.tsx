import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ShieldCheck,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertTriangle,
  Scale,
  Activity,
  Layers,
  HelpCircle,
  CheckCircle2,
  Lock,
  Compass,
  FileText
} from "lucide-react";
import { AnalyzeResult } from "../types";
import { useAppTheme } from "../context/ThemeContext";
import {
  ReflectionDraft,
  loadPromptCache,
  savePromptCache,
  getPromptCacheKey
} from "../lib/reflectionStorage";

interface ReflectionCheckpointViewProps {
  idea: string;
  results: AnalyzeResult;
  onProceedToExport: () => void;
  onBackToJourney: () => void;
  onRedoWithReformedPrompt: (newPrompt: string) => void;
}

export default function ReflectionCheckpointView({
  idea,
  results,
  onProceedToExport,
  onBackToJourney,
  onRedoWithReformedPrompt,
}: ReflectionCheckpointViewProps) {
  const { isLightMode } = useAppTheme();

  // Load initial draft from prompt-keyed cache or initialize
  const [draft, setDraft] = useState<ReflectionDraft>(() => {
    const cached = loadPromptCache(idea);
    if (cached?.draft) {
      return cached.draft;
    }
    return {
      systemicHumility: "",
      riskAllocation: "",
      thresholdsIndicators: "",
      governanceControls: "",
      reformedPrompt: idea || "",
    };
  });

  const [lastSavedTime, setLastSavedTime] = useState<string>("");
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving">("saved");
  const [confirmSkipModal, setConfirmSkipModal] = useState<boolean>(false);

  // Derive findings/tensions from the 3 POVs for contextual grounding
  const contextualTensions = useMemo(() => {
    const povs = results?.data?.povs || [];
    const tradeoffs: string[] = [];
    const perverseRisks: string[] = [];

    povs.forEach((pov) => {
      if (pov.iceberg?.quadrants?.knownTradeoffs?.text) {
        tradeoffs.push(pov.iceberg.quadrants.knownTradeoffs.text);
      }
      if (pov.iceberg?.quadrants?.perverseRisks?.text) {
        perverseRisks.push(pov.iceberg.quadrants.perverseRisks.text);
      }
    });

    return {
      tradeoff: tradeoffs[0] || "Secondary burdens may disproportionately fall on vulnerable populations.",
      rootCause: perverseRisks[0] || "Underlying institutional dependencies may resist top-down interventions.",
    };
  }, [results]);

  // Compute completeness score (0 to 4)
  const answeredCount = useMemo(() => {
    let count = 0;
    if (draft.systemicHumility.trim().length > 0) count++;
    if (draft.riskAllocation.trim().length > 0) count++;
    if (draft.thresholdsIndicators.trim().length > 0) count++;
    if (draft.governanceControls.trim().length > 0) count++;
    return count;
  }, [draft]);

  const isCalibrated = answeredCount >= 2; // At least 2 commitments to earn calibration seal
  const isFullyComplete = answeredCount === 4;

  // Autosave handler with debounce
  useEffect(() => {
    setSaveStatus("saving");
    const timeout = setTimeout(() => {
      savePromptCache(idea, draft);
      setSaveStatus("saved");
      setLastSavedTime(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
    }, 400);

    return () => clearTimeout(timeout);
  }, [draft, idea]);

  const handleFieldChange = (field: keyof ReflectionDraft, value: string) => {
    setDraft((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Helper to weave the 4 answers into a reformed prompt draft
  const handleWeaveDraft = () => {
    const parts: string[] = [idea.trim()];
    const constraints: string[] = [];

    if (draft.systemicHumility.trim()) {
      constraints.push(`accounting for systemic vulnerability: ${draft.systemicHumility.trim()}`);
    }
    if (draft.riskAllocation.trim()) {
      constraints.push(`protecting exposed stakeholders: ${draft.riskAllocation.trim()}`);
    }
    if (draft.thresholdsIndicators.trim()) {
      constraints.push(`halting if harm indicator triggers: ${draft.thresholdsIndicators.trim()}`);
    }
    if (draft.governanceControls.trim()) {
      constraints.push(`governed by safeguards: ${draft.governanceControls.trim()}`);
    }

    if (constraints.length > 0) {
      parts.push(`subject to the following ethical boundary conditions: ${constraints.join("; ")}.`);
    }

    const reformed = parts.join(" — ");
    handleFieldChange("reformedPrompt", reformed);
  };

  const handleResetReformedPrompt = () => {
    handleFieldChange("reformedPrompt", idea);
  };

  const handleRedoSubmit = () => {
    const promptToRun = draft.reformedPrompt.trim() || idea;
    // Save draft state first
    savePromptCache(idea, draft);
    onRedoWithReformedPrompt(promptToRun);
  };

  return (
    <div
      className={`min-h-screen pt-20 pb-24 px-4 md:px-8 font-sans transition-colors duration-500 ${
        isLightMode
          ? "bg-[#FAF7F2] text-stone-900 selection:bg-[#D9534F] selection:text-white"
          : "bg-[#050505] text-white selection:bg-[#FF4D4D] selection:text-white"
      }`}
    >
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Navigation Breadcrumb / Step Indicator */}
        <div className="flex items-center justify-between border-b pb-4 border-stone-200 dark:border-white/10">
          <button
            onClick={onBackToJourney}
            className={`flex items-center gap-2 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
              isLightMode ? "text-stone-600 hover:text-stone-950" : "text-zinc-400 hover:text-white"
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to 3-Model Journey</span>
          </button>

          <div className="flex items-center gap-3">
            <span
              className={`text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 font-bold ${
                isLightMode ? "bg-stone-200 text-stone-800" : "bg-white/10 text-zinc-300"
              }`}
            >
              Milestone Gate // Step 3 of 4
            </span>
            <span
              className={`text-[10px] font-mono uppercase tracking-wider ${
                saveStatus === "saving" ? "text-amber-500 animate-pulse" : "text-emerald-500"
              }`}
            >
              {saveStatus === "saving" ? "Autosaving..." : `Autosaved ${lastSavedTime ? `@ ${lastSavedTime}` : ""}`}
            </span>
          </div>
        </div>

        {/* Milestone Hero Banner */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 flex items-center justify-center font-bold text-xs ${
                isLightMode ? "bg-[#D9534F] text-white" : "bg-[#FF4D4D] text-white"
              }`}
            >
              <Scale className="w-4 h-4" />
            </div>
            <span className="font-mono text-xs uppercase tracking-widest font-black text-[#D9534F] dark:text-[#FF4D4D]">
              Things to Consider // Reflection Checkpoint
            </span>
          </div>

          <h1 className="text-2xl md:text-4xl font-display font-extrabold tracking-tight">
            Reflect & Ground Your Proposal Before Final Export
          </h1>

          <p
            className={`text-sm md:text-base leading-relaxed max-w-3xl ${
              isLightMode ? "text-stone-600" : "text-zinc-400"
            }`}
          >
            The 3-lens audit revealed latent systemic dependencies and secondary trade-offs. Before publishing or
            exporting this policy intervention, take a few moments to reflect on these 4 open-ended considerations and
            weave safeguards into your final dossier.
          </p>
        </div>

        {/* Diagnostic Tension Recap Card */}
        <div
          className={`border p-5 rounded-xl transition-all ${
            isLightMode
              ? "bg-white border-stone-200 shadow-sm"
              : "bg-white/[0.03] border-white/10"
          }`}
        >
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400 font-bold block">
                Target Proposal Under Audit
              </span>
              <p className="font-display font-bold text-base md:text-lg">"{idea}"</p>
            </div>

            {/* Calibration Status Badge */}
            <div className="shrink-0 text-right">
              <span className="text-[9px] font-mono uppercase tracking-widest block text-stone-400 mb-1">
                Reflection Status
              </span>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                  isCalibrated
                    ? isLightMode
                      ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                      : "bg-emerald-950/60 text-emerald-300 border border-emerald-600/50"
                    : isLightMode
                    ? "bg-amber-100 text-amber-900 border border-amber-300"
                    : "bg-amber-950/60 text-amber-300 border border-amber-600/50"
                }`}
              >
                {isCalibrated ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Grounded ({answeredCount}/4)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>In Progress ({answeredCount}/4)</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-stone-200/60 dark:border-white/5 text-xs">
            <div className="flex items-start gap-2">
              <span className="font-mono text-[9px] uppercase tracking-wider font-bold text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                Key Tradeoff:
              </span>
              <span className={isLightMode ? "text-stone-700" : "text-zinc-300"}>{contextualTensions.tradeoff}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-mono text-[9px] uppercase tracking-wider font-bold text-rose-600 dark:text-rose-400 shrink-0 mt-0.5">
                Root Vulnerability:
              </span>
              <span className={isLightMode ? "text-stone-700" : "text-zinc-300"}>{contextualTensions.rootCause}</span>
            </div>
          </div>
        </div>

        {/* The 4 Open-Ended Questions (Clean, Blank Inputs to Encourage Independent Thinking) */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg md:text-xl font-display font-bold tracking-tight">
              The 4 Open-Ended Questions
            </h2>
            <span className="text-xs font-mono text-stone-400">
              {answeredCount} of 4 answered (Autosaved by prompt ID)
            </span>
          </div>

          {/* Question 1: Systemic Humility */}
          <div
            className={`border p-5 rounded-xl transition-all ${
              isLightMode
                ? "bg-white border-stone-200 focus-within:border-stone-900 shadow-sm"
                : "bg-white/[0.02] border-white/10 focus-within:border-white/40"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-mono text-[10px] uppercase tracking-widest font-black text-[#D9534F] dark:text-[#FF4D4D]">
                01 // Systemic Humility
              </span>
              {draft.systemicHumility.trim() && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              )}
            </div>
            <label
              htmlFor="field-systemic-humility"
              className="block font-medium text-sm md:text-base leading-snug mb-3"
            >
              “Where might your original assumptions break down when faced with real-world complexity?”
            </label>
            <input
              id="field-systemic-humility"
              type="text"
              value={draft.systemicHumility}
              onChange={(e) => handleFieldChange("systemicHumility", e.target.value)}
              placeholder="State a failure mode or fragile assumption..."
              className={`w-full px-3.5 py-2.5 text-xs md:text-sm font-sans border rounded-lg transition-colors focus:outline-none ${
                isLightMode
                  ? "bg-stone-50 border-stone-300 text-stone-900 focus:bg-white focus:border-stone-900"
                  : "bg-black/60 border-white/15 text-white focus:bg-black focus:border-white/50"
              }`}
            />
          </div>

          {/* Question 2: Risk & Impact Allocation */}
          <div
            className={`border p-5 rounded-xl transition-all ${
              isLightMode
                ? "bg-white border-stone-200 focus-within:border-stone-900 shadow-sm"
                : "bg-white/[0.02] border-white/10 focus-within:border-white/40"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-mono text-[10px] uppercase tracking-widest font-black text-amber-600 dark:text-amber-400">
                02 // Risk & Impact Allocation
              </span>
              {draft.riskAllocation.trim() && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              )}
            </div>
            <label
              htmlFor="field-risk-allocation"
              className="block font-medium text-sm md:text-base leading-snug mb-3"
            >
              “Who or what is most exposed to the secondary consequences of this intervention?”
            </label>
            <input
              id="field-risk-allocation"
              type="text"
              value={draft.riskAllocation}
              onChange={(e) => handleFieldChange("riskAllocation", e.target.value)}
              placeholder="Identify the most vulnerable population, ecology, or system..."
              className={`w-full px-3.5 py-2.5 text-xs md:text-sm font-sans border rounded-lg transition-colors focus:outline-none ${
                isLightMode
                  ? "bg-stone-50 border-stone-300 text-stone-900 focus:bg-white focus:border-stone-900"
                  : "bg-black/60 border-white/15 text-white focus:bg-black focus:border-white/50"
              }`}
            />
          </div>

          {/* Question 3: Thresholds & Indicators */}
          <div
            className={`border p-5 rounded-xl transition-all ${
              isLightMode
                ? "bg-white border-stone-200 focus-within:border-stone-900 shadow-sm"
                : "bg-white/[0.02] border-white/10 focus-within:border-white/40"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-mono text-[10px] uppercase tracking-widest font-black text-blue-600 dark:text-blue-400">
                03 // Thresholds & Indicators
              </span>
              {draft.thresholdsIndicators.trim() && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              )}
            </div>
            <label
              htmlFor="field-thresholds-indicators"
              className="block font-medium text-sm md:text-base leading-snug mb-3"
            >
              “What signal or condition would indicate this intervention is failing or causing harm?”
            </label>
            <input
              id="field-thresholds-indicators"
              type="text"
              value={draft.thresholdsIndicators}
              onChange={(e) => handleFieldChange("thresholdsIndicators", e.target.value)}
              placeholder="Define a quantitative or observable kill-switch threshold..."
              className={`w-full px-3.5 py-2.5 text-xs md:text-sm font-sans border rounded-lg transition-colors focus:outline-none ${
                isLightMode
                  ? "bg-stone-50 border-stone-300 text-stone-900 focus:bg-white focus:border-stone-900"
                  : "bg-black/60 border-white/15 text-white focus:bg-black focus:border-white/50"
              }`}
            />
          </div>

          {/* Question 4: Governance & Controls */}
          <div
            className={`border p-5 rounded-xl transition-all ${
              isLightMode
                ? "bg-white border-stone-200 focus-within:border-stone-900 shadow-sm"
                : "bg-white/[0.02] border-white/10 focus-within:border-white/40"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-mono text-[10px] uppercase tracking-widest font-black text-emerald-600 dark:text-emerald-400">
                04 // Governance & Controls
              </span>
              {draft.governanceControls.trim() && (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              )}
            </div>
            <label
              htmlFor="field-governance-controls"
              className="block font-medium text-sm md:text-base leading-snug mb-3"
            >
              “What safeguards, overrides, or constraints should govern this deployment?”
            </label>
            <input
              id="field-governance-controls"
              type="text"
              value={draft.governanceControls}
              onChange={(e) => handleFieldChange("governanceControls", e.target.value)}
              placeholder="Specify human-in-the-loop triggers, regulatory caps, or legal oversight..."
              className={`w-full px-3.5 py-2.5 text-xs md:text-sm font-sans border rounded-lg transition-colors focus:outline-none ${
                isLightMode
                  ? "bg-stone-50 border-stone-300 text-stone-900 focus:bg-white focus:border-stone-900"
                  : "bg-black/60 border-white/15 text-white focus:bg-black focus:border-white/50"
              }`}
            />
          </div>
        </div>

        {/* Reformed Prompt Construction Canvas */}
        <div
          className={`border p-6 rounded-xl space-y-4 ${
            isLightMode
              ? "bg-white border-stone-200 shadow-sm"
              : "bg-white/[0.03] border-white/10"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest font-black text-stone-500 block mb-1">
                Prompt Canvas // Synthesis & Recalibration
              </span>
              <h3 className="font-display font-bold text-base md:text-lg">
                Reformed Prompt Construction
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleWeaveDraft}
                className={`px-3 py-1.5 border text-xs font-mono font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                  isLightMode
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                    : "border-emerald-500/40 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-900/40"
                }`}
                title="Synthesize the 4 answers into the reformed prompt draft"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Weave Draft From Answers</span>
              </button>

              <button
                onClick={handleResetReformedPrompt}
                className={`p-1.5 border text-xs font-mono rounded-lg transition-colors cursor-pointer ${
                  isLightMode
                    ? "border-stone-300 text-stone-600 hover:bg-stone-100"
                    : "border-white/15 text-zinc-400 hover:bg-white/10"
                }`}
                title="Reset back to original prompt"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <label
            htmlFor="canvas-reformed-prompt"
            className={`block text-xs leading-relaxed ${isLightMode ? "text-stone-600" : "text-zinc-400"}`}
          >
            Rewrite your prompt incorporating the constraints and safeguards identified above:
          </label>

          <textarea
            id="canvas-reformed-prompt"
            rows={4}
            value={draft.reformedPrompt}
            onChange={(e) => handleFieldChange("reformedPrompt", e.target.value)}
            className={`w-full p-4 font-mono text-xs md:text-sm border rounded-lg leading-relaxed transition-colors focus:outline-none ${
              isLightMode
                ? "bg-stone-50 border-stone-300 text-stone-900 focus:bg-white focus:border-stone-900"
                : "bg-black/60 border-white/15 text-white focus:bg-black focus:border-white/50"
            }`}
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-2">
            <span className="font-mono text-[10px] text-stone-400">
              Target Key: <code className="opacity-80">{getPromptCacheKey(idea)}</code>
            </span>

            {/* Redo Action Button */}
            <button
              onClick={handleRedoSubmit}
              disabled={!draft.reformedPrompt.trim()}
              className={`px-4 py-2 border font-mono font-bold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                isLightMode
                  ? "border-[#D9534F] text-[#D9534F] hover:bg-[#D9534F] hover:text-white"
                  : "border-[#FF4D4D] text-[#FF4D4D] hover:bg-[#FF4D4D] hover:text-white"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Redo Full Audit With Reformed Prompt</span>
            </button>
          </div>
        </div>

        {/* Primary Milestone Action Bar */}
        <div
          className={`border-t pt-8 flex flex-col md:flex-row items-center justify-between gap-4 ${
            isLightMode ? "border-stone-200" : "border-white/10"
          }`}
        >
          <button
            onClick={() => {
              if (answeredCount === 0) {
                setConfirmSkipModal(true);
              } else {
                onProceedToExport();
              }
            }}
            className={`text-xs font-mono uppercase tracking-wider underline cursor-pointer transition-colors ${
              isLightMode ? "text-stone-500 hover:text-stone-800" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Skip to Raw Export (Uncalibrated)
          </button>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <button
              onClick={onProceedToExport}
              className={`w-full sm:w-auto px-8 py-3.5 font-display font-bold text-xs tracking-widest uppercase transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 cursor-pointer shadow-lg rounded-xl ${
                isCalibrated
                  ? isLightMode
                    ? "bg-[#D9534F] hover:bg-[#C94743] text-white"
                    : "bg-[#FF4D4D] hover:bg-[#E03A3A] text-white"
                  : isLightMode
                  ? "bg-stone-900 hover:bg-stone-800 text-white"
                  : "bg-white hover:bg-neutral-200 text-black"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isCalibrated ? "Seal Reflection & Export Calibrated Dossier" : "Proceed to Export Dossier"}
              </span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation modal if user clicks skip with zero reflections */}
      <AnimatePresence>
        {confirmSkipModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`max-w-md w-full p-6 rounded-2xl border shadow-2xl space-y-4 ${
                isLightMode ? "bg-white border-stone-200 text-stone-900" : "bg-[#101010] border-white/10 text-white"
              }`}
            >
              <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-display font-bold text-base">Export As Uncalibrated?</h3>
              </div>
              <p className={`text-xs leading-relaxed ${isLightMode ? "text-stone-600" : "text-zinc-400"}`}>
                Your exported dossier will include an{" "}
                <span className="font-bold text-amber-600 dark:text-amber-400">"UNCALIBRATED DRAFT"</span> watermark
                indicating that systemic humility and secondary risks remain unaddressed by the author.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setConfirmSkipModal(false)}
                  className={`px-4 py-2 text-xs font-mono uppercase font-bold border rounded-lg cursor-pointer ${
                    isLightMode ? "border-stone-300 hover:bg-stone-100" : "border-white/15 hover:bg-white/10"
                  }`}
                >
                  Stay & Reflect
                </button>
                <button
                  onClick={() => {
                    setConfirmSkipModal(false);
                    onProceedToExport();
                  }}
                  className="px-4 py-2 text-xs font-mono uppercase font-bold bg-amber-600 text-white rounded-lg hover:bg-amber-700 cursor-pointer"
                >
                  Export Anyway
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
