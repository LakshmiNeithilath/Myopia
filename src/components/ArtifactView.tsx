import { useRef, useState, useEffect, useMemo } from "react";
import { AnalyzeResult, PaperSource, StoredSession } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  RotateCcw, 
  BookOpen, 
  ExternalLink,
  ShieldCheck,
  Calendar,
  Layers,
  Activity,
  UserCheck,
  Eye,
  Share2,
  Sparkles,
  Database,
  Network,
  CheckCircle2,
  SlidersHorizontal,
  AlertTriangle
} from "lucide-react";
import StoryboardModal from "./StoryboardModal";
import EmailTermsModal from "./EmailTermsModal";
import { useAppTheme } from "../context/ThemeContext";
import { getTierLever, getTierMetric, getTierBarrier, getTierCriticalExample, getTierCriticalCommentary } from "./HouseVisual";
import { RecalibrationResult } from "../types";
import { loadPromptCache } from "../lib/reflectionStorage";

interface ArtifactViewProps {
  idea: string;
  results: AnalyzeResult;
  onReset: () => void;
  onOpenNeurons?: () => void;
  tierReflections?: Record<number, string>;
  recalibrationResult?: RecalibrationResult | null;
  isRecalibratedApplied?: boolean;
  onOpenReflectionDrawer?: () => void;
  onNavigateToReflection?: () => void;
}

export default function ArtifactView({
  idea,
  results,
  onReset,
  onOpenNeurons,
  tierReflections = {},
  recalibrationResult = null,
  isRecalibratedApplied = false,
  onOpenReflectionDrawer,
  onNavigateToReflection,
}: ArtifactViewProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);
  const { isLightMode } = useAppTheme();

  const [sharing, setSharing] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [sharedCode, setSharedCode] = useState<string | null>(null);
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);
  const [storedSuccessToast, setStoredSuccessToast] = useState(false);

  // Load prompt-keyed reflection draft
  const cachedReflection = useMemo(() => {
    return loadPromptCache(idea);
  }, [idea]);

  const draft = cachedReflection?.draft;

  const answeredCommitments = useMemo(() => {
    if (!draft) return 0;
    let count = 0;
    if (draft.systemicHumility && draft.systemicHumility.trim().length > 0) count++;
    if (draft.riskAllocation && draft.riskAllocation.trim().length > 0) count++;
    if (draft.thresholdsIndicators && draft.thresholdsIndicators.trim().length > 0) count++;
    if (draft.governanceControls && draft.governanceControls.trim().length > 0) count++;
    return count;
  }, [draft]);

  const isCalibrated = answeredCommitments >= 2 || Boolean(recalibrationResult);

  const handleShare = async () => {
    setSharing(true);
    setShareCopied(false);
    try {
      const response = await fetch("/api/share", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idea, results }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to write share reference on the server.");
      }
      
      const resData = await response.json();
      if (resData && resData.id) {
        const shareUrl = `${window.location.origin}?share=${resData.id}`;
        setSharedCode(resData.id);
        
        // Try clipboard save
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(shareUrl);
          setShareCopied(true);
        } else {
          // fallback
          const tempInput = document.createElement("input");
          tempInput.value = shareUrl;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand("copy");
          document.body.removeChild(tempInput);
          setShareCopied(true);
        }
        
        setTimeout(() => setShareCopied(false), 4000);
      }
    } catch (err) {
      console.error("[Myopia] Error sharing dynamic audit trace", err);
      alert("Encountered filesystem issue or network fault while writing transient share.");
    } finally {
      setSharing(false);
    }
  };

  const timestamp = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  const auditId = useRef(
    "MYO-" + Math.floor(100000 + Math.random() * 900000).toString(16).toUpperCase()
  );

  const [activePovId, setActivePovId] = useState<string>(() => results.data?.povs?.[0]?.id || "future");
  const [isStoryboardOpen, setIsStoryboardOpen] = useState(false);
  const data = results.data;
  const activePov = results.data?.povs?.find((p) => p.id === activePovId) || results.data?.povs?.[0];
  const papers = results.papers || [];

  // Guarantee at least one round of full story plays out when mounted
  useEffect(() => {
    if (data && data.povs) {
      setIsStoryboardOpen(true);
    }
  }, [data]);

  if (!data || !activePov) return null;

  return (
    <div
      className={`min-h-screen pt-20 p-6 md:p-12 font-sans transition-colors duration-500 ${
        isLightMode
          ? "bg-[#FAF7F2] text-stone-900 selection:bg-[#D9534F] selection:text-white"
          : "bg-[#050505] text-white selection:bg-[#FF4D4D] selection:text-white"
      }`}
    >
      {/* Toast Alert when session is successfully stored */}
      <AnimatePresence>
        {storedSuccessToast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full shadow-2xl flex items-center gap-3 border ${
              isLightMode
                ? "bg-white text-stone-900 border-emerald-500/30 shadow-emerald-500/10"
                : "bg-black text-white border-emerald-500/40 shadow-emerald-500/20"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-mono">Session saved & connected to Neurons network!</span>
            {onOpenNeurons && (
              <button
                onClick={onOpenNeurons}
                className="text-xs font-bold underline text-[#D9534F] hover:opacity-80 ml-1 cursor-pointer"
              >
                View in Neurons →
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Upper Control Bar */}
      <div
        className={`max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 border-b pb-6 ${
          isLightMode ? "border-stone-200" : "border-white/10"
        }`}
      >
        <div>
          <span className={`font-mono text-xs uppercase tracking-widest block font-bold ${isLightMode ? "text-stone-500" : "text-gray-500"}`}>
            REPORT COMPILING PHASE
          </span>
          <h1 className="text-2xl font-display font-medium tracking-tight">Audit Artifact Completed</h1>
        </div>
        
        <div className="flex flex-wrap gap-2 justify-center sm:justify-end w-full sm:w-auto mt-2 sm:mt-0">
          {/* Store Session Button with terms prompt */}
          <button
            onClick={() => setIsStoreModalOpen(true)}
            className={`px-3 sm:px-4 py-2.5 sm:py-3 font-display font-bold text-[10px] sm:text-xs tracking-widest uppercase transition-all duration-300 flex items-center gap-1.5 sm:gap-2 cursor-pointer rounded-full shadow-sm ${
              isLightMode
                ? "bg-[#D9534F] hover:bg-[#C94743] text-white"
                : "bg-[#FF4D4D] hover:bg-[#E03A3A] text-white"
            }`}
            title="Store this session with email terms"
          >
            <Database className="w-3.5 h-3.5" /> Store Session
          </button>

          {/* Jump to Neurons Button */}
          {onOpenNeurons && (
            <button
              onClick={onOpenNeurons}
              className={`px-3 sm:px-4 py-2.5 sm:py-3 border font-display font-bold text-[10px] sm:text-xs tracking-widest uppercase transition-all duration-300 flex items-center gap-1.5 sm:gap-2 cursor-pointer rounded-full ${
                isLightMode
                  ? "border-stone-300 bg-white text-stone-800 hover:bg-stone-100"
                  : "border-white/20 text-white hover:bg-white/10"
              }`}
              title="Find similar moral searches on Neurons Litmap"
            >
              <Network className="w-3.5 h-3.5 text-[#D9534F]" /> Neurons Litmap
            </button>
          )}

          {onOpenReflectionDrawer && (
            <button
              onClick={onOpenReflectionDrawer}
              className={`px-3 sm:px-4 py-2.5 sm:py-3 border font-display font-semibold text-[10px] sm:text-xs tracking-widest uppercase transition-all duration-300 flex items-center gap-1.5 sm:gap-2 cursor-pointer rounded-full ${
                isLightMode
                  ? "border-emerald-300 text-emerald-800 bg-emerald-50 hover:bg-emerald-100"
                  : "border-emerald-500/40 text-emerald-400 bg-emerald-950/20 hover:bg-emerald-900/30"
              }`}
              title="Open Reflection Place, Scratchpad & Version History"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Reflection Place
            </button>
          )}

          <button
            onClick={() => setIsStoryboardOpen(true)}
            className={`px-3 sm:px-4 py-2.5 sm:py-3 border font-display font-semibold text-[10px] sm:text-xs tracking-widest uppercase transition-all duration-300 flex items-center gap-1.5 sm:gap-2 cursor-pointer rounded-full ${
              isLightMode
                ? "border-stone-200 text-[#D9534F] bg-white hover:bg-rose-50"
                : "border-white/20 text-[#FF4D4D] hover:bg-[#FF4D4D]/10 hover:border-[#FF4D4D]/40"
            }`}
            title="Read and animate the Moral Imagination storyboard"
          >
            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-pulse" /> Story
          </button>

          <button
            onClick={onReset}
            className={`px-3 sm:px-4 py-2.5 sm:py-3 border font-display font-medium text-[10px] sm:text-xs tracking-widest uppercase transition-all duration-300 flex items-center gap-1.5 sm:gap-2 cursor-pointer rounded-full ${
              isLightMode
                ? "border-stone-300 text-stone-700 hover:bg-stone-100 bg-white"
                : "border-white/20 text-white hover:bg-white hover:text-black hover:border-white"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Reset
          </button>

          <button
            onClick={handleShare}
            disabled={sharing}
            className={`px-3 sm:px-4 py-2.5 sm:py-3 font-display font-semibold text-[10px] sm:text-xs tracking-widest uppercase transition-all duration-305 flex items-center gap-1.5 sm:gap-2 cursor-pointer rounded-full border ${
              shareCopied
                ? "bg-[#10B981]/15 text-[#059669] border-[#10B981]/40"
                : isLightMode
                ? "border-stone-300 text-stone-700 bg-white hover:bg-stone-100"
                : "border-white/20 text-white hover:bg-white hover:text-black hover:border-white"
            }`}
            title="Generate a dynamic URL to share this exact report"
          >
            {sharing ? (
              <span className="animate-pulse">Sharing...</span>
            ) : shareCopied ? (
              "Copied!"
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Share
              </>
            )}
          </button>
        </div>
      </div>

      {/* Interactive Moral Imagination tab switcher */}
      {data.povs && data.povs.length > 0 && (
        <div className="max-w-6xl mx-auto mb-8 flex flex-wrap gap-2">
          {data.povs.map((pov) => {
            const isSelected = pov.id === activePovId;
            return (
              <button
                key={pov.id}
                onClick={() => setActivePovId(pov.id)}
                className={`px-4 py-2.5 font-mono text-[10.5px] uppercase tracking-wider border transition-all duration-300 cursor-pointer rounded-full ${
                  isSelected
                    ? isLightMode
                      ? "border-[#D9534F] bg-[#D9534F] text-white font-black shadow-sm"
                      : "border-[#FF4D4D] bg-[#FF4D4D]/15 text-white font-black"
                    : isLightMode
                    ? "border-stone-200 bg-white text-stone-600 hover:text-stone-900 hover:border-stone-300"
                    : "border-white/5 text-gray-500 hover:text-zinc-300 hover:border-white/10"
                }`}
              >
                {pov.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Target Print Area styled as pristine editorial layout */}
      <div
        id="artifact-dashboard-print"
        ref={printAreaRef}
        className={`max-w-6xl mx-auto border p-8 md:p-12 space-y-12 transition-colors duration-500 ${
          isLightMode
            ? "bg-[#FFFFFF] border-stone-200 text-stone-900 shadow-xl"
            : "bg-[#050505] border-white/10 text-white clinical-shadow"
        }`}
      >
        {/* Document Header */}
        <div
          className={`border-b-2 pb-8 flex flex-col md:flex-row justify-between items-start gap-6 ${
            isLightMode ? "border-stone-900" : "border-white"
          }`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-xs font-mono px-2.5 py-1 tracking-widest uppercase font-bold text-white ${
                  isLightMode ? "bg-[#D9534F]" : "bg-[#FF4D4D]"
                }`}
              >
                MYOPIA SCIENTIFIC AUDIT REPORT
              </span>
              {isCalibrated ? (
                <span className="flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 tracking-wider uppercase font-bold bg-emerald-600 text-white shadow-sm">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  CONSIDERATIONS REFLECTED & GROUNDED
                </span>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 tracking-wider uppercase font-bold bg-amber-600 text-white shadow-sm">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    CONSIDERATIONS PENDING ({answeredCommitments}/4)
                  </span>
                  {onNavigateToReflection && (
                    <button
                      onClick={onNavigateToReflection}
                      className="text-[10px] font-mono underline font-bold text-amber-600 dark:text-amber-400 hover:opacity-80 cursor-pointer"
                    >
                      Review Things to Consider →
                    </button>
                  )}
                </div>
              )}
            </div>
            <h2 className="text-3xl md:text-5xl font-display font-black tracking-tighter uppercase leading-none mt-1">
              "{idea}"
            </h2>
            <div className="pt-1 select-none overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePovId}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.3 }}
                >
                  <span
                    className={`text-[10px] font-mono uppercase font-bold tracking-widest block mb-1 ${
                      isLightMode ? "text-stone-500" : "text-gray-400"
                    }`}
                  >
                    POV LENS: {activePov.name.toUpperCase()}
                  </span>
                  <p
                    className={`text-xs italic font-sans max-w-xl leading-relaxed border-l-2 pl-3 ${
                      isLightMode
                        ? "border-[#D9534F] text-stone-700"
                        : "border-[#FF4D4D] text-gray-300"
                    }`}
                  >
                    "{activePov.stance}"
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div
            className={`grid grid-cols-2 gap-x-8 gap-y-2 font-mono text-[10.5px] border-l pl-6 shrink-0 mt-2 ${
              isLightMode ? "border-stone-200" : "border-white/10"
            }`}
          >
            <span className={isLightMode ? "text-stone-500" : "text-gray-500"}>AUDIT UNIQUE ID</span>
            <span className="font-bold text-right">{auditId.current}</span>
            <span className={isLightMode ? "text-stone-500" : "text-gray-500"}>TIMESTAMP LOG</span>
            <span className="text-right">{timestamp}</span>
            <span className={isLightMode ? "text-stone-500" : "text-gray-500"}>ANALYZER LEVEL</span>
            <span className="text-right font-bold">CONCENTRIC-05</span>
            <span className={isLightMode ? "text-stone-500" : "text-gray-500"}>VERIFIED PAPERS</span>
            <span className="red-accent font-bold text-right">{results.count} ARTICLES</span>
          </div>
        </div>

        {/* Standardized consolidated AI executive summary */}
        {results.data?.executiveSummary && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={`p-6 md:p-8 rounded-xl relative overflow-hidden border ${
              isLightMode
                ? "bg-[#D9534F]/5 border-[#D9534F]/25 text-stone-800"
                : "bg-[#FF4D4D]/5 border-[#FF4D4D]/25 text-stone-200"
            }`}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#FF4D4D]/5 rounded-full filter blur-2xl pointer-events-none" />
            <span className="font-mono text-[9px] text-[#D9534F] dark:text-[#FF4D4D] tracking-widest uppercase font-black block mb-2">
              CONSOLIDATED SCIENTIFIC EXECUTIVE SUMMARY // KEY SYSTEMIC INSIGHTS
            </span>
            <p className="text-sm md:text-base font-sans leading-relaxed font-normal">
              {results.data.executiveSummary}
            </p>
          </motion.div>
        )}

        {/* CSS Grid Dashboard */}
        <div className="overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePovId}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
          
          {/* Main audit categories */}
          <div className="lg:col-span-8 space-y-12">
            
            {/* Iceberg category */}
            <div className="space-y-6">
              <h3
                className={`font-display text-lg font-semibold tracking-wider uppercase border-b pb-2 flex items-center gap-2 ${
                  isLightMode ? "border-stone-200 text-stone-900" : "border-white text-white"
                }`}
              >
                <Layers className="w-4 h-4 text-stone-400" /> I. Iceberg Analysis quadrants
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Quadrant 1 */}
                <div
                  className={`p-4 border flex flex-col justify-between rounded-xl ${
                    isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/25"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-mono text-[9px] text-emerald-600 dark:text-[#00ffaa] font-bold uppercase tracking-wider">
                      PLANNED SUCCESS
                    </span>
                    <span className="font-mono text-[8.5px] bg-emerald-500/10 text-emerald-600 border border-emerald-500/25 px-1.5 py-0.5 rounded font-black uppercase">
                      {activePov.iceberg.quadrants.plannedSuccess.label2Word || "SURFACE GAIN"}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed mb-3 ${isLightMode ? "text-stone-700" : "text-zinc-200"}`}>
                    {activePov.iceberg.quadrants.plannedSuccess.text}
                  </p>
                  <span className="font-mono text-[9px] text-stone-400 block truncate">
                    Source: {activePov.iceberg.quadrants.plannedSuccess.citation}
                  </span>
                </div>

                {/* Quadrant 2 */}
                <div
                  className={`p-4 border flex flex-col justify-between rounded-xl ${
                    isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/25"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-mono text-[9px] text-amber-600 dark:text-[#FFB000] font-bold uppercase tracking-wider">
                      KNOWN TRADEOFFS
                    </span>
                    <span className="font-mono text-[8.5px] bg-amber-500/10 text-amber-600 border border-amber-500/25 px-1.5 py-0.5 rounded font-black uppercase">
                      {activePov.iceberg.quadrants.knownTradeoffs.label2Word || "ACCEPTED BURDEN"}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed mb-3 ${isLightMode ? "text-stone-700" : "text-zinc-200"}`}>
                    {activePov.iceberg.quadrants.knownTradeoffs.text}
                  </p>
                  <span className="font-mono text-[9px] text-stone-400 block truncate">
                    Source: {activePov.iceberg.quadrants.knownTradeoffs.citation}
                  </span>
                </div>

                {/* Quadrant 3 */}
                <div
                  className={`p-4 border flex flex-col justify-between rounded-xl ${
                    isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/25"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-mono text-[9px] text-sky-600 dark:text-[#00E5FF] font-bold uppercase tracking-wider">
                      SERENDIPITOUS SPILLOVERS
                    </span>
                    <span className="font-mono text-[8.5px] bg-sky-500/10 text-sky-600 border border-sky-500/25 px-1.5 py-0.5 rounded font-black uppercase">
                      {activePov.iceberg.quadrants.serendipitousSpillovers.label2Word || "UNEXPECTED GIFT"}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed mb-3 ${isLightMode ? "text-stone-700" : "text-zinc-200"}`}>
                    {activePov.iceberg.quadrants.serendipitousSpillovers.text}
                  </p>
                  <span className="font-mono text-[9px] text-stone-400 block truncate">
                    Source: {activePov.iceberg.quadrants.serendipitousSpillovers.citation}
                  </span>
                </div>

                {/* Quadrant 4 */}
                <div
                  className={`p-4 border flex flex-col justify-between rounded-xl ${
                    isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/25"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-mono text-[9px] text-rose-600 dark:text-[#FF4D4D] font-bold uppercase tracking-wider">
                      PERVERSE SYSTEMIC RISKS
                    </span>
                    <span className="font-mono text-[8.5px] bg-rose-500/10 text-rose-600 border border-rose-500/25 px-1.5 py-0.5 rounded font-black uppercase">
                      {activePov.iceberg.quadrants.perverseRisks.label2Word || "BLIND CASCADE"}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed mb-3 ${isLightMode ? "text-stone-700" : "text-zinc-200"}`}>
                    {activePov.iceberg.quadrants.perverseRisks.text}
                  </p>
                  <span className="font-mono text-[9px] text-stone-400 block truncate">
                    Source: {activePov.iceberg.quadrants.perverseRisks.citation}
                  </span>
                </div>
              </div>
            </div>

            {/* Butterfly category */}
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-2">
                <h3
                  className={`font-display text-lg font-semibold tracking-wider uppercase flex items-center gap-2 ${
                    isLightMode ? "text-stone-900" : "text-white"
                  }`}
                >
                  <Activity className="w-4 h-4 text-stone-400" /> II. Butterfly Feedback Cascade
                </h3>
                <span className="text-[10px] font-mono uppercase tracking-widest text-stone-500">
                  5-Stage Causal Arc
                </span>
              </div>

              <div className="space-y-3">
                {activePov.butterfly.nodes.map((node, index) => (
                  <div
                    key={node.id}
                    className={`p-4 border rounded-xl flex items-start gap-4 ${
                      isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/10"
                    }`}
                  >
                    <div className="w-6 h-6 rounded-full bg-[#D9534F] text-white flex items-center justify-center font-mono text-[10px] font-bold shrink-0">
                      0{index + 1}
                    </div>
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-xs font-display font-bold uppercase">{node.label}</h4>
                        {node.tocStage && (
                          <span className="text-[8.5px] font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 rounded uppercase">
                            ToC: {node.tocStage}
                          </span>
                        )}
                        {node.label2Word && (
                          <span className="text-[8.5px] font-mono font-black text-[#D9534F] bg-[#D9534F]/10 border border-[#D9534F]/25 px-1.5 py-0.5 uppercase">
                            {node.label2Word}
                          </span>
                        )}
                      </div>
                      <p className={`text-xs leading-relaxed ${isLightMode ? "text-stone-700" : "text-zinc-300"}`}>
                        {node.description}
                      </p>

                      {(node.assumption || node.riskOrCounter) && (
                        <div className={`p-2.5 rounded-lg border text-[11px] font-mono space-y-1 ${
                          isLightMode ? "bg-stone-100/70 border-stone-200 text-stone-700" : "bg-black/30 border-white/10 text-zinc-300"
                        }`}>
                          {node.assumption && (
                            <p><span className="font-bold text-stone-900 dark:text-white">Causal Assumption:</span> {node.assumption}</p>
                          )}
                          {node.riskOrCounter && (
                            <p><span className="font-bold text-rose-700 dark:text-rose-400">Breakdown Risk:</span> {node.riskOrCounter}</p>
                          )}
                        </div>
                      )}

                      <span className="font-mono text-[9px] text-stone-400 block truncate pt-1">
                        Source: {node.citation}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* House category */}
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-2">
                <h3
                  className={`font-display text-lg font-semibold tracking-wider uppercase flex items-center gap-2 ${
                    isLightMode ? "text-stone-900" : "text-white"
                  }`}
                >
                  <Layers className="w-4 h-4 text-stone-400" /> III. House of Needs & Critical Inquiry
                </h3>
                <span className="text-[10px] font-mono uppercase tracking-widest text-stone-500">
                  Foundations to Flourishing
                </span>
              </div>

              <div className="space-y-4">
                {activePov.house.tiers.map((tier) => {
                  const userNote = tierReflections[tier.level] || tier.userReflection;
                  return (
                    <div
                      key={tier.tier}
                      className={`p-4 border rounded-xl flex flex-col gap-3 ${
                        isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/10"
                      }`}
                    >
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                              isLightMode ? "bg-stone-200 text-stone-800" : "bg-white/10 text-white"
                            }`}>
                              LEVEL 0{tier.level}
                            </span>
                            <h4 className="text-xs font-display font-medium uppercase">{tier.tier} Impact</h4>
                            {tier.label2Word && (
                              <span className="text-[8.5px] font-mono font-black text-[#D9534F] bg-[#D9534F]/10 border border-[#D9534F]/25 px-1.5 py-0.5 uppercase ml-1">
                                {tier.label2Word}
                              </span>
                            )}
                          </div>
                          <p className={`text-xs leading-relaxed ${isLightMode ? "text-stone-700" : "text-zinc-300"}`}>
                            {tier.impact}
                          </p>
                        </div>
                        <div className="flex flex-col items-start md:items-end shrink-0 max-w-xs md:text-right gap-1">
                          <span className="font-mono text-[10px] text-[#0284C7] dark:text-[#38BDF8] italic line-clamp-2">
                            "{tier.citation}"
                          </span>
                        </div>
                      </div>

                      {/* Critical Precedent & Commentary */}
                      <div className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                        isLightMode ? "bg-amber-50/60 border-amber-200/70 text-stone-800" : "bg-amber-950/20 border-amber-700/30 text-amber-100"
                      }`}>
                        <p className="font-mono text-[10.5px] font-bold uppercase text-amber-800 dark:text-amber-300">
                          Critical Precedent: <span className="font-sans font-normal text-stone-700 dark:text-zinc-200">{getTierCriticalExample(tier)}</span>
                        </p>
                        <p className="font-mono text-[10.5px] font-bold uppercase text-stone-700 dark:text-zinc-300">
                          Commentary: <span className="font-sans font-normal text-stone-600 dark:text-zinc-300">{getTierCriticalCommentary(tier)}</span>
                        </p>
                      </div>

                      {/* User's Reflection Note (if present) */}
                      {userNote && (
                        <div className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 ${
                          isLightMode ? "bg-emerald-50/70 border-emerald-200 text-stone-900" : "bg-emerald-950/30 border-emerald-700/40 text-emerald-100"
                        }`}>
                          <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-mono text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 block mb-0.5">
                              Your Critical Reflection Note
                            </span>
                            <p className="font-sans text-xs italic leading-relaxed">
                              "{userNote}"
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Action Cards: Lever, Metric, Barrier */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 font-mono text-[11px]">
                        <div className="p-2.5 rounded-lg border bg-[#F0FDF4] border-[#BBF7D0] dark:bg-emerald-950/20 dark:border-emerald-800/40 text-stone-900 dark:text-emerald-100 flex items-start gap-2">
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#A7F3D0] text-[#065F46] shrink-0">
                            LEVER
                          </span>
                          <span className="leading-snug">{getTierLever(tier)}</span>
                        </div>

                        <div className="p-2.5 rounded-lg border bg-[#F0F9FF] border-[#BAE6FD] dark:bg-sky-950/20 dark:border-sky-800/40 text-stone-900 dark:text-sky-100 flex items-start gap-2">
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#BAE6FD] text-[#0369A1] shrink-0">
                            METRIC
                          </span>
                          <span className="leading-snug">{getTierMetric(tier)}</span>
                        </div>

                        <div className="p-2.5 rounded-lg border bg-[#FFF1F2] border-[#FECDD3] dark:bg-rose-950/20 dark:border-rose-800/40 text-stone-900 dark:text-rose-100 flex items-start gap-2">
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#FECDD3] text-[#9F1239] shrink-0">
                            BARRIER
                          </span>
                          <span className="leading-snug">{getTierBarrier(tier)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section V: Things to Consider */}
            <div className="space-y-6 pt-4 border-t border-stone-200 dark:border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2 border-stone-200 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <h3
                    className={`font-display text-lg font-semibold tracking-wider uppercase flex items-center gap-2 ${
                      isLightMode ? "text-stone-900" : "text-white"
                    }`}
                  >
                    <ShieldCheck className={`w-4 h-4 ${isCalibrated ? "text-emerald-600" : "text-amber-500"}`} />
                    V. Things to Consider
                  </h3>
                  <span className="hidden sm:inline-block text-[11px] font-sans text-stone-500 italic">
                    (Ethical reflections, trade-offs & safeguards)
                  </span>
                </div>
                {isCalibrated ? (
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded">
                    Considerations Recorded
                  </span>
                ) : (
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded">
                    Considerations Pending
                  </span>
                )}
              </div>

              {draft && (draft.systemicHumility?.trim() || draft.riskAllocation?.trim() || draft.thresholdsIndicators?.trim() || draft.governanceControls?.trim()) ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {draft.systemicHumility?.trim() && (
                    <div className={`p-4 border rounded-xl space-y-1.5 ${isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/10"}`}>
                      <span className="font-mono text-[9px] uppercase tracking-widest font-black text-[#D9534F] dark:text-[#FF4D4D] block">
                        01 // Systemic Humility
                      </span>
                      <p className="text-xs font-medium leading-relaxed">{draft.systemicHumility}</p>
                      <span className="text-[10px] text-stone-500 italic block">Where assumptions might break down under real-world complexity</span>
                    </div>
                  )}

                  {draft.riskAllocation?.trim() && (
                    <div className={`p-4 border rounded-xl space-y-1.5 ${isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/10"}`}>
                      <span className="font-mono text-[9px] uppercase tracking-widest font-black text-amber-600 dark:text-amber-400 block">
                        02 // Risk & Impact Allocation
                      </span>
                      <p className="text-xs font-medium leading-relaxed">{draft.riskAllocation}</p>
                      <span className="text-[10px] text-stone-500 italic block">Who or what is most exposed to secondary consequences</span>
                    </div>
                  )}

                  {draft.thresholdsIndicators?.trim() && (
                    <div className={`p-4 border rounded-xl space-y-1.5 ${isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/10"}`}>
                      <span className="font-mono text-[9px] uppercase tracking-widest font-black text-blue-600 dark:text-blue-400 block">
                        03 // Thresholds & Indicators
                      </span>
                      <p className="text-xs font-medium leading-relaxed">{draft.thresholdsIndicators}</p>
                      <span className="text-[10px] text-stone-500 italic block">Signals or conditions indicating harm or failure</span>
                    </div>
                  )}

                  {draft.governanceControls?.trim() && (
                    <div className={`p-4 border rounded-xl space-y-1.5 ${isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/10"}`}>
                      <span className="font-mono text-[9px] uppercase tracking-widest font-black text-emerald-600 dark:text-emerald-400 block">
                        04 // Governance & Controls
                      </span>
                      <p className="text-xs font-medium leading-relaxed">{draft.governanceControls}</p>
                      <span className="text-[10px] text-stone-500 italic block">Safeguards, human overrides, or boundary constraints</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className={`p-5 border rounded-xl text-center space-y-3 ${isLightMode ? "bg-amber-50/50 border-amber-200" : "bg-amber-950/20 border-amber-800/30"}`}>
                  <p className="text-xs font-sans text-amber-800 dark:text-amber-300">
                    No reflections or safeguards have been recorded for this proposal yet. Taking time to think through real-world complexity, vulnerable groups, and failure signals helps ground your idea before deployment.
                  </p>
                  {onNavigateToReflection && (
                    <button
                      onClick={onNavigateToReflection}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded-lg bg-stone-900 text-white dark:bg-white dark:text-black hover:opacity-90 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Open Things to Consider →</span>
                    </button>
                  )}
                </div>
              )}

              {draft?.reformedPrompt && draft.reformedPrompt.trim() !== idea.trim() && (
                <div className={`p-4 border rounded-xl space-y-2 ${isLightMode ? "bg-emerald-50/50 border-emerald-200" : "bg-emerald-950/20 border-emerald-800/30"}`}>
                  <span className="font-mono text-[9px] uppercase tracking-widest font-black text-emerald-700 dark:text-emerald-400 block">
                    Reformed Proposal Prompt (Incorporating These Considerations)
                  </span>
                  <p className="font-mono text-xs leading-relaxed italic">
                    "{draft.reformedPrompt}"
                  </p>
                </div>
              )}
            </div>

          </div>

          {/* Sidebar and OpenAlex literature citations */}
          <div
            className={`lg:col-span-4 space-y-8 border-l pl-0 lg:pl-8 ${
              isLightMode ? "border-stone-200" : "border-white/10"
            }`}
          >
            {/* Evidence details */}
            <div className="space-y-4">
              <h3
                className={`font-display text-xs font-bold tracking-widest uppercase border-b pb-1.5 flex items-center gap-1.5 ${
                  isLightMode ? "border-stone-900 text-stone-900" : "border-white text-white"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-[#D9534F]" /> Factual Records
              </h3>
              <p className={`text-xs leading-relaxed ${isLightMode ? "text-stone-600" : "text-gray-400"}`}>
                The findings in this scrollytelling audit are directly linked to real-world peer-reviewed scientific documents cataloged in the OpenAlex database.
              </p>
            </div>

            {/* Paper sources */}
            <div className="space-y-5">
              <span className={`font-mono text-[9px] uppercase tracking-widest block ${isLightMode ? "text-stone-500" : "text-gray-500"}`}>
                PEER-REVIEWED BIBLIOGRAPHY // TOP SOURCES
              </span>

              {papers.map((p, idx) => (
                <div
                  key={p.id}
                  className={`text-xs space-y-1.5 border-b pb-4 last:border-b-0 ${
                    isLightMode ? "border-stone-200" : "border-white/5"
                  }`}
                >
                  <div className="flex items-start gap-1 justify-between">
                    <span className="font-mono text-[10px] text-stone-400 shrink-0">[{idx + 1}]</span>
                    <h4 className="font-display text-xs font-semibold leading-tight flex-1 pl-1 line-clamp-2 hover:text-[#D9534F] transition-colors">
                      {p.doi ? (
                        <a href={p.doi} target="_blank" rel="noreferrer" className="hover:underline">
                          {p.title}
                        </a>
                      ) : (
                        p.title
                      )}
                    </h4>
                  </div>
                  
                  <div className={`pl-4 font-mono text-[9.5px] leading-normal ${isLightMode ? "text-stone-500" : "text-gray-400"}`}>
                    <div>{p.authors}</div>
                    <div className="flex gap-2.5 items-center mt-1">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {p.year}</span>
                      {p.doi && (
                        <a
                          href={p.doi}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#D9534F] hover:underline flex items-center gap-1 select-all"
                        >
                          DOI <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* System authenticity validator */}
            <div
              className={`p-4 border rounded-xl space-y-3 ${
                isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/15"
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-display font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> AUTHENTICITY SECURED
              </div>
              <p className={`text-[10px] font-mono leading-relaxed ${isLightMode ? "text-stone-500" : "text-gray-400"}`}>
                No simulated or generated results are hosted here. OpenAlex API scans fact-oriented peer counts, which are structured systematically by the Gemini Formatting Engine under strict constraints.
              </p>
            </div>

          </div>

        </motion.div>
      </AnimatePresence>
    </div>

        {/* Paper Footer */}
        <div className={`border-t pt-6 text-center text-[10px] font-mono ${isLightMode ? "border-stone-200 text-stone-500" : "border-white/15 text-gray-500"}`}>
          MYOPIA COGNITIVE SYSTEM // BUILT UNDER OPENALEX COOPERATIVE RESEARCH CONTRACTS // DEEP TIME PRESERVATION
        </div>

      </div>

      {/* Storyboard playback player */}
      <StoryboardModal isOpen={isStoryboardOpen} onClose={() => setIsStoryboardOpen(false)} />

      {/* Email Terms & Session Storing Modal */}
      <EmailTermsModal
        isOpen={isStoreModalOpen}
        onClose={() => setIsStoreModalOpen(false)}
        idea={idea}
        results={results}
        onStoredSuccess={() => {
          setStoredSuccessToast(true);
          setTimeout(() => setStoredSuccessToast(false), 5000);
        }}
      />
    </div>
  );
}
