import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import IcebergVisual from "./IcebergVisual";
import ButterflyVisual from "./ButterflyVisual";
import HouseVisual from "./HouseVisual";
import { AnalyzeResult, POVData, RecalibrationResult } from "../types";
import { getThemeByPov } from "../lib/themes";
import { ArrowRight, AlertTriangle, Milestone, Users, Sparkles, Eye, Compass, Scale, SlidersHorizontal, RotateCcw, ShieldCheck } from "lucide-react";
import StoryboardModal from "./StoryboardModal";
import { useAppTheme } from "../context/ThemeContext";

interface JourneyViewProps {
  data: NonNullable<AnalyzeResult["data"]>;
  onComplete: () => void;
  idea: string;
  tierReflections?: Record<number, string>;
  onSaveTierReflection?: (level: number, note: string) => void;
  onOpenReflectionDrawer?: () => void;
  isRecalibratedApplied?: boolean;
  recalibratedPOV?: POVData | null;
  recalibrationResult?: RecalibrationResult | null;
}

export default function JourneyView({
  data,
  onComplete,
  idea,
  tierReflections,
  onSaveTierReflection,
  onOpenReflectionDrawer,
  isRecalibratedApplied = false,
  recalibratedPOV = null,
  recalibrationResult = null,
}: JourneyViewProps) {
  const { isLightMode } = useAppTheme();
  const [activeTab, setActiveTab] = useState<"iceberg" | "butterfly" | "house">("iceberg");
  const [activePovId, setActivePovId] = useState<string>(() => data.povs?.[0]?.id || "future");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStoryboardOpen, setIsStoryboardOpen] = useState(false);

  const baseActivePov = data.povs?.find((p) => p.id === activePovId) || data.povs?.[0];
  const activePov = (isRecalibratedApplied && recalibratedPOV) ? recalibratedPOV : baseActivePov;
  const theme = getThemeByPov(activePov?.id || activePovId, isLightMode);

  const handleNextTab = () => {
    if (activeTab === "iceberg") {
      setActiveTab("butterfly");
    } else if (activeTab === "butterfly") {
      setActiveTab("house");
    } else if (activeTab === "house") {
      onComplete();
    }
  };

  return (
    <div className={`relative min-h-[100vh] w-full flex flex-col font-sans transition-all duration-700 ${theme.bgColor} overflow-hidden`}>
      
      {/* Dynamic Floating HUD: Choose Persona & Choose View Screen */}
      {!isModalOpen && (
        <div className="fixed top-16 left-4 right-4 z-40 pointer-events-none flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Persona Select HUD Capsule */}
          <div className="flex items-center gap-2 max-w-full overflow-x-auto no-scrollbar">
            <div className={`pointer-events-auto flex items-center gap-1.5 border backdrop-blur-md p-1.5 rounded-[22px] shadow-lg max-w-full ${
              isLightMode ? "bg-white/95 text-stone-900 border-stone-200" : "bg-black/90 text-white " + theme.borderColor
            }`}>
              <div className="flex items-center gap-1.5 px-2 shrink-0">
                <Users className={`w-3.5 h-3.5 ${theme.accentText}`} />
                <span className={`hidden lg:inline font-mono text-[9px] uppercase tracking-widest font-extrabold shrink-0 ${
                  isLightMode ? "text-stone-500" : "text-zinc-400"
                }`}>Persona:</span>
              </div>
              
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {data.povs.map((pov) => {
                  const isSelected = pov.id === activePovId;
                  return (
                    <button
                      key={pov.id}
                      onClick={() => setActivePovId(pov.id)}
                      className={`px-3 py-1 rounded-full font-mono text-[9.5px] uppercase tracking-wider font-extrabold transition-all duration-300 cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? isLightMode
                            ? "bg-stone-900 text-white font-black shadow-md"
                            : `${theme.accentText} bg-white/10 border border-white/10 font-black`
                          : isLightMode
                          ? "text-stone-600 hover:text-stone-950 hover:bg-stone-100"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {pov.name}
                    </button>
                  );
                })}
              </div>

              {/* Story trigger */}
              <button
                onClick={() => setIsStoryboardOpen(true)}
                className={`ml-1 px-2.5 py-1 rounded-full text-[9px] font-mono uppercase tracking-wider font-bold border transition-colors flex items-center gap-1 shrink-0 ${
                  isLightMode
                    ? "border-rose-200 bg-rose-50 text-[#D9534F] hover:bg-rose-100"
                    : "border-rose-900/50 bg-rose-950/20 text-[#FF4D4D] hover:bg-rose-900/40"
                }`}
                title="Play Deep-Time Moral Imagination Storyboard"
              >
                <Eye className="w-3 h-3" />
                <span className="hidden sm:inline">Story</span>
              </button>

              {/* Dynamic Recalibration Stance Pill */}
              {isRecalibratedApplied && onOpenReflectionDrawer && (
                <button
                  onClick={onOpenReflectionDrawer}
                  className={`ml-1 px-2.5 py-1 rounded-full text-[9px] font-mono uppercase tracking-wider font-bold border transition-colors flex items-center gap-1 shrink-0 cursor-pointer ${
                    isLightMode
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      : "border-emerald-500/40 bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/50"
                  }`}
                  title="Recalibrated stance active based on your reflections. Click to open synthesis drawer."
                >
                  <Sparkles className="w-3 h-3 text-emerald-500 animate-pulse" />
                  <span className="hidden sm:inline">Recalibrated Active</span>
                </button>
              )}
            </div>
          </div>

          {/* View Switch HUD Tabs Capsule */}
          <div className={`pointer-events-auto flex items-center gap-1 p-1 border backdrop-blur-md rounded-[20px] sm:rounded-full shadow-lg max-w-full overflow-x-auto no-scrollbar ${
            isLightMode ? "bg-white/95 border-stone-200" : "bg-black/95 " + theme.borderColor
          }`}>
            <button
              onClick={() => setActiveTab("iceberg")}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[9px] sm:text-[10.5px] uppercase tracking-wider font-extrabold transition-all duration-300 cursor-pointer whitespace-nowrap ${
                activeTab === "iceberg"
                  ? isLightMode
                    ? "bg-stone-900 text-white font-black shadow-md"
                    : `${theme.accentText} bg-white/10 border border-white/10 font-black`
                  : isLightMode
                  ? "text-stone-700 hover:text-stone-950 hover:bg-stone-100 font-bold"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <span>I. Iceberg</span>
            </button>
            <button
              onClick={() => setActiveTab("butterfly")}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[9px] sm:text-[10.5px] uppercase tracking-wider font-extrabold transition-all duration-300 cursor-pointer whitespace-nowrap ${
                activeTab === "butterfly"
                  ? isLightMode
                    ? "bg-stone-900 text-white font-black shadow-md"
                    : `${theme.accentText} bg-white/10 border border-white/10 font-black`
                  : isLightMode
                  ? "text-stone-700 hover:text-stone-950 hover:bg-stone-100 font-bold"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <span>II. Butterfly Effect</span>
            </button>
            <button
              onClick={() => setActiveTab("house")}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[9px] sm:text-[10.5px] uppercase tracking-wider font-extrabold transition-all duration-300 cursor-pointer whitespace-nowrap ${
                activeTab === "house"
                  ? isLightMode
                    ? "bg-stone-900 text-white font-black shadow-md"
                    : `${theme.accentText} bg-white/10 border border-white/10 font-black`
                  : isLightMode
                  ? "text-stone-700 hover:text-stone-950 hover:bg-stone-100 font-bold"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <span>III. House of Needs</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Core Viewport Container */}
      <div className="w-full h-screen relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${activePovId}`}
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.4 }}
            className="w-full h-full"
          >
            {activeTab === "iceberg" && activePov?.iceberg && (
              <IcebergVisual
                data={activePov.iceberg}
                theme={theme}
                povStance={activePov?.stance}
                onModalToggle={setIsModalOpen}
                onProceed={handleNextTab}
              />
            )}
            {activeTab === "butterfly" && activePov?.butterfly && (
              <ButterflyVisual
                data={activePov.butterfly}
                theme={theme}
                povStance={activePov?.stance}
                onModalToggle={setIsModalOpen}
              />
            )}
            {activeTab === "house" && activePov?.house && (
              <HouseVisual
                data={activePov.house}
                theme={theme}
                povStance={activePov?.stance}
                onModalToggle={setIsModalOpen}
                tierReflections={tierReflections}
                onSaveTierReflection={onSaveTierReflection}
                onOpenReflectionDrawer={onOpenReflectionDrawer}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Inline Bottom Step-by-Step Flow Controls */}
      {!isModalOpen && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 pointer-events-auto flex items-center justify-center gap-3">
          {activeTab !== "house" ? (
            <>
              <button
                onClick={handleNextTab}
                className={`px-6 py-3 border text-[11px] font-bold tracking-widest uppercase transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 rounded-full ${
                  isLightMode
                    ? "bg-[#D9534F] text-white border-[#D9534F] hover:bg-[#C94743]"
                    : `bg-black text-[#00FFAA] ${theme.borderRadius} ${theme.borderColor} hover:bg-white hover:text-black`
                }`}
              >
                <span>
                  Proceed to {activeTab === "iceberg" ? "Butterfly Effect" : "House of Needs"}
                </span>
                <ArrowRight className="w-4 h-4 animate-pulse" />
              </button>
              <button
                onClick={onComplete}
                className={`hidden sm:flex px-4 py-2.5 border text-[10px] font-mono uppercase font-bold tracking-wider rounded-full cursor-pointer transition-colors ${
                  isLightMode
                    ? "bg-white text-stone-700 border-stone-300 hover:bg-stone-100"
                    : "bg-black/80 text-zinc-300 border-white/20 hover:text-white hover:bg-white/10"
                }`}
                title="Proceed to Things to Consider"
              >
                Things to Consider →
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={onComplete}
                className={`px-8 py-3.5 font-bold text-[11px] tracking-widest uppercase transition-all duration-300 hover:scale-105 flex items-center gap-2 cursor-pointer shadow-xl rounded-full ${
                  isLightMode
                    ? "bg-stone-900 text-white hover:bg-stone-800"
                    : "bg-white text-black hover:bg-neutral-200"
                } ${theme.borderRadius}`}
              >
                <ShieldCheck className={`w-4 h-4 ${isLightMode ? "text-white" : "text-black"} shrink-0`} />
                <span>Proceed to Things to Consider →</span>
              </button>
              <span className={`text-[10px] font-mono tracking-wider uppercase font-bold ${
                isLightMode ? "text-stone-700" : "text-zinc-500"
              }`}>
                3-Model Systemic Audit Completed · Things to Consider Before Export
              </span>
            </div>
          )}
        </div>
      )}

      {/* Full Player Control Hub for Moral Imagination Stickman storyboard */}
      <StoryboardModal isOpen={isStoryboardOpen} onClose={() => setIsStoryboardOpen(false)} />

    </div>
  );
}
