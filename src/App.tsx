import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, X } from "lucide-react";
import { AppStep, AnalyzeResult, StoredSession, RecalibrationResult } from "./types";
import LandingView from "./components/LandingView";
import ConfessionalView from "./components/ConfessionalView";
import DataVoid from "./components/DataVoid";
import JourneyView from "./components/JourneyView";
import ArtifactView from "./components/ArtifactView";
import NeuronsView from "./components/NeuronsView";
import NavigationHeader from "./components/NavigationHeader";
import SavedSessionsDrawer from "./components/SavedSessionsDrawer";
import ReflectionDrawer from "./components/ReflectionDrawer";
import ReflectionCheckpointView from "./components/ReflectionCheckpointView";
import StakeholderWebView from "./components/StakeholderWebView";
import EmailTermsModal from "./components/EmailTermsModal";
import { ThemeProvider, useAppTheme } from "./context/ThemeContext";

function MainAppContent() {
  const [step, setStep] = useState<AppStep>(AppStep.LANDING);
  const [idea, setIdea] = useState("");
  const [results, setResults] = useState<AnalyzeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDataReady, setIsDataReady] = useState(false);

  const [shareLoading, setShareLoading] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [isSavedDrawerOpen, setIsSavedDrawerOpen] = useState(false);
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);

  // Dynamic user reflection and total system recalibration state
  const [isReflectionDrawerOpen, setIsReflectionDrawerOpen] = useState(false);
  const [tierReflections, setTierReflections] = useState<Record<number, string>>({});
  const [recalibrationResult, setRecalibrationResult] = useState<RecalibrationResult | null>(null);
  const [isRecalibratedApplied, setIsRecalibratedApplied] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  const handleSaveTierReflection = (level: number, note: string) => {
    setTierReflections((prev) => ({ ...prev, [level]: note }));
  };

  const { isLightMode } = useAppTheme();

  // Check URL parameters for dynamic sharing
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareId = params.get("share");
    const viewParam = params.get("view");

    if (viewParam === "neurons") {
      setStep(AppStep.NEURONS);
    }

    if (shareId) {
      setShareLoading(true);
      fetch(`/api/share/${shareId}`)
        .then((res) => {
          if (!res.ok) {
            throw new Error("Shared audit not found or expired.");
          }
          return res.json();
        })
        .then((data) => {
          if (data && data.results) {
            setIdea(data.idea);
            setResults(data.results);
            setStep(AppStep.EXPORT); // Load straight into completed report view
          } else {
            throw new Error("Invalid shared data format.");
          }
        })
        .catch((err) => {
          console.error("Failed to fetch shared context:", err);
          setShareError(err.message || "Failed to load the shared audit report.");
          // clean the url param
          window.history.replaceState({}, document.title, window.location.pathname);
          setStep(AppStep.LANDING);
        })
        .finally(() => {
          setShareLoading(false);
        });
    }
  }, []);

  // Retrieve OpenAlex and Gemini-formatted consequence mappings from full-stack server
  const handleConsultConsensus = async (submittedIdea: string, apiKey: string) => {
    setIdea(submittedIdea);
    setLoading(true);
    setStep(AppStep.LOADING);
    setIsDataReady(false);

    try {
      const response = await fetch(
        `/api/analyze?idea=${encodeURIComponent(submittedIdea)}&apiKey=${encodeURIComponent(apiKey)}`
      );

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const text = await response.text();
        throw new Error(
          response.ok
            ? "Server returned unexpected HTML rather than JSON. The request may have timed out."
            : `Server returned error (${response.status}): ${text.substring(0, 100)}`
        );
      }

      if (!response.ok) {
        let serverError = `Server returned status: ${response.status}`;
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            serverError = errData.error;
          }
        } catch {
          // Keep generic status error
        }
        throw new Error(serverError);
      }

      const payload: AnalyzeResult = await response.json();
      if (!payload || (!payload.data && payload.count !== 0)) {
        throw new Error("Invalid response structure received from consensus engine.");
      }

      setResults(payload);
      setIsDataReady(true); // Trigger the bubble tension build and burst in ConfessionalView
    } catch (error: any) {
      console.error("Malfunctions analyzing literature counts:", error);
      setAnalysisError(error.message || "Unable to complete consensus audit. Please try again.");
      setStep(AppStep.CONFESSIONAL);
      setLoading(false);
    }
  };

  const handleBurstComplete = () => {
    setLoading(false);
    if (results && results.count === 0) {
      setStep(AppStep.DATA_VOID);
    } else {
      setStep(AppStep.STAKEHOLDER_WEB);
    }
  };

  const handleReset = () => {
    setIdea("");
    setResults(null);
    setIsDataReady(false);
    setTierReflections({});
    setRecalibrationResult(null);
    setIsRecalibratedApplied(false);
    setActiveSessionId(null);
    // If we loaded a shared audit, clean the query parameter so they on-refresh don't trigger reload
    if (window.location.search.includes("share=")) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    setStep(AppStep.CONFESSIONAL);
  };

  const handleRedoWithReformedPrompt = (reformedPrompt: string) => {
    setIsReflectionDrawerOpen(false);
    setIdea(reformedPrompt);
    setRecalibrationResult(null);
    setIsRecalibratedApplied(false);
    // Restart analysis directly with the reformed prompt
    handleConsultConsensus(reformedPrompt, "");
  };

  const handleSelectAuditFromNeurons = (selectedIdea: string, selectedResults: AnalyzeResult) => {
    setIdea(selectedIdea);
    setResults(selectedResults);
    setActiveSessionId(null);
    setStep(AppStep.EXPORT);
  };

  const handleLoadSavedSession = (session: StoredSession) => {
    setIdea(session.idea);
    setResults(session.results);
    setActiveSessionId(session.id);
    if (session.recalibration) {
      setRecalibrationResult(session.recalibration);
      setIsRecalibratedApplied(true);
    }
    if (session.reflections) {
      setTierReflections(session.reflections as Record<number, string>);
    }
    setStep(AppStep.EXPORT);
  };

  const currentStepView = () => {
    if (shareLoading) {
      return (
        <div className={`w-full h-screen flex flex-col justify-center items-center p-6 text-center select-none ${
          isLightMode ? "bg-[#FAF7F2] text-stone-900" : "bg-[#050505] text-white"
        }`}>
          <svg className="w-10 h-10 text-[#D9534F] animate-pulse mb-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <h2 className="text-xl font-display font-medium tracking-tight mb-2">
            De-indexing Shared Audit Context...
          </h2>
          <p className="text-xs text-stone-500 font-mono tracking-widest uppercase">
            Restoring deep-time simulation maps
          </p>
        </div>
      );
    }

    switch (step) {
      case AppStep.LANDING:
        return (
          <motion.div
            key="step-landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full"
          >
            <LandingView onNext={() => setStep(AppStep.CONFESSIONAL)} />
          </motion.div>
        );

      case AppStep.CONFESSIONAL:
      case AppStep.LOADING:
        return (
          <motion.div
            key="step-confessional"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full"
          >
            <ConfessionalView 
              onSubmit={handleConsultConsensus} 
              isLoading={loading} 
              isDataReady={isDataReady}
              onBurstComplete={handleBurstComplete}
            />
          </motion.div>
        );

      case AppStep.DATA_VOID:
        return (
          <motion.div
            key="step-void"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full"
          >
            <DataVoid idea={idea} onReset={handleReset} />
          </motion.div>
        );

      case AppStep.STAKEHOLDER_WEB:
        if (!results) return null;
        return (
          <motion.div
            key="step-stakeholder-web"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full"
          >
            <StakeholderWebView
              idea={idea}
              results={results}
              onProceedToJourney={() => setStep(AppStep.JOURNEY)}
              onBackToConfessional={() => setStep(AppStep.CONFESSIONAL)}
            />
          </motion.div>
        );

      case AppStep.JOURNEY:
        if (!results || !results.data) return null;
        return (
          <motion.div
            key="step-journey"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full"
          >
            <JourneyView
              idea={idea}
              data={results.data}
              onComplete={() => setStep(AppStep.REFLECTION)}
              tierReflections={tierReflections}
              onSaveTierReflection={handleSaveTierReflection}
              onOpenReflectionDrawer={() => setIsReflectionDrawerOpen(true)}
              isRecalibratedApplied={isRecalibratedApplied}
              recalibratedPOV={recalibrationResult?.recalibratedPOV || null}
              recalibrationResult={recalibrationResult}
            />
          </motion.div>
        );

      case AppStep.REFLECTION:
        if (!results) return null;
        return (
          <motion.div
            key="step-reflection"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <ReflectionCheckpointView
              idea={idea}
              results={results}
              onProceedToExport={() => setStep(AppStep.EXPORT)}
              onBackToJourney={() => setStep(AppStep.JOURNEY)}
              onRedoWithReformedPrompt={handleRedoWithReformedPrompt}
            />
          </motion.div>
        );

      case AppStep.EXPORT:
        if (!results) return null;
        return (
          <motion.div
            key="step-export"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full"
          >
            <ArtifactView
              idea={idea}
              results={results}
              onReset={handleReset}
              onOpenNeurons={() => setStep(AppStep.NEURONS)}
              tierReflections={tierReflections}
              recalibrationResult={recalibrationResult}
              isRecalibratedApplied={isRecalibratedApplied}
              onOpenReflectionDrawer={() => setIsReflectionDrawerOpen(true)}
              onNavigateToReflection={() => setStep(AppStep.REFLECTION)}
            />
          </motion.div>
        );

      case AppStep.NEURONS:
        return (
          <motion.div
            key="step-neurons"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full"
          >
            <NeuronsView
              currentIdea={idea}
              onSelectAudit={handleSelectAuditFromNeurons}
              onBackToStudio={() => {
                if (results) {
                  setStep(AppStep.EXPORT);
                } else {
                  setStep(AppStep.CONFESSIONAL);
                }
              }}
              onOpenStoreModal={() => {
                if (results) {
                  setIsStoreModalOpen(true);
                }
              }}
            />
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`w-full min-h-screen relative font-sans transition-colors duration-500 ${
      isLightMode ? "bg-[#FAF7F2] text-stone-900" : "bg-[#050505] text-white"
    }`}>
      {/* Universal Navigation Header */}
      <NavigationHeader
        currentStep={step}
        onNavigateStep={(newStep) => setStep(newStep)}
        onOpenSavedDrawer={() => setIsSavedDrawerOpen(true)}
        onOpenStoreModal={results ? () => setIsStoreModalOpen(true) : undefined}
        hasActiveResults={Boolean(results)}
        onOpenReflectionDrawer={results ? () => setIsReflectionDrawerOpen(true) : undefined}
        reflectionNotesCount={Object.values(tierReflections).filter((v) => typeof v === "string" && v.trim().length > 0).length}
        isRecalibratedApplied={isRecalibratedApplied}
      />

      {/* Analysis Error Toast */}
      <AnimatePresence>
        {analysisError && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 max-w-md w-[90%] px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between gap-3 border ${
              isLightMode
                ? "bg-rose-50 text-rose-900 border-rose-200"
                : "bg-rose-950/90 text-rose-200 border-rose-800"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <p className="text-xs font-medium leading-tight">{analysisError}</p>
            </div>
            <button
              onClick={() => setAnalysisError(null)}
              className="p-1 rounded-full hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main View Router */}
      <AnimatePresence mode="wait">
        {currentStepView()}
      </AnimatePresence>

      {/* Saved Sessions Drawer */}
      <SavedSessionsDrawer
        isOpen={isSavedDrawerOpen}
        onClose={() => setIsSavedDrawerOpen(false)}
        onLoadSession={handleLoadSavedSession}
        onOpenNeurons={() => setStep(AppStep.NEURONS)}
      />

      {/* Dynamic System Recalibration & Reflection Drawer */}
      {results && results.data && results.data.povs && results.data.povs.length > 0 && (
        <ReflectionDrawer
          isOpen={isReflectionDrawerOpen}
          onClose={() => setIsReflectionDrawerOpen(false)}
          idea={idea}
          currentPOV={results.data.povs[0]}
          papers={results.papers || []}
          tierReflections={tierReflections}
          onSaveTierReflection={handleSaveTierReflection}
          recalibrationResult={recalibrationResult}
          onRecalibrationCalculated={(res) => setRecalibrationResult(res)}
          isRecalibratedApplied={isRecalibratedApplied}
          onToggleApplyRecalibration={(applied) => setIsRecalibratedApplied(applied)}
          sessionId={activeSessionId}
          onRedoWithReformedPrompt={handleRedoWithReformedPrompt}
        />
      )}

      {/* Session Storing & Terms Modal */}
      {results && (
        <EmailTermsModal
          isOpen={isStoreModalOpen}
          onClose={() => setIsStoreModalOpen(false)}
          idea={idea}
          results={results}
          onStoredSuccess={() => {
            // Keep user on export or let them explore
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainAppContent />
    </ThemeProvider>
  );
}
