import React from "react";
import { Eye, Sun, Moon, Network, Database, Sparkles, BookOpen, SlidersHorizontal } from "lucide-react";
import { useAppTheme } from "../context/ThemeContext";
import { AppStep } from "../types";

interface NavigationHeaderProps {
  currentStep: AppStep;
  onNavigateStep: (step: AppStep) => void;
  onOpenSavedDrawer: () => void;
  onOpenStoreModal?: () => void;
  hasActiveResults?: boolean;
  onOpenReflectionDrawer?: () => void;
  reflectionNotesCount?: number;
  isRecalibratedApplied?: boolean;
}

export default function NavigationHeader({
  currentStep,
  onNavigateStep,
  onOpenSavedDrawer,
  onOpenStoreModal,
  hasActiveResults,
  onOpenReflectionDrawer,
  reflectionNotesCount,
  isRecalibratedApplied,
}: NavigationHeaderProps) {
  const { themeMode, toggleThemeMode, isLightMode, storedCount, userEmail } = useAppTheme();

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 px-4 md:px-8 py-3 flex items-center justify-between border-b backdrop-blur-md transition-colors duration-500 ${
        isLightMode
          ? "bg-[#FAF8F5]/85 border-stone-200/80 text-stone-900"
          : "bg-black/80 border-white/10 text-white"
      }`}
    >
      {/* Brand & Step indicator */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => onNavigateStep(AppStep.LANDING)}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-transform group-hover:scale-105 ${
              isLightMode ? "bg-[#D9534F] text-white" : "bg-[#FF4D4D] text-white"
            }`}
          >
            <Eye className="w-4 h-4" />
          </div>
          <span className="font-display font-black text-sm tracking-tight uppercase">
            MYOPIA <span className="font-normal text-[10px] opacity-60">2.0</span>
          </span>
        </button>

        {/* Step navigation tabs */}
        <div className="hidden sm:flex items-center gap-1 pl-3 border-l border-stone-300 dark:border-white/10">
          <button
            onClick={() => onNavigateStep(AppStep.CONFESSIONAL)}
            className={`px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
              currentStep === AppStep.CONFESSIONAL || currentStep === AppStep.LANDING || currentStep === AppStep.LOADING
                ? isLightMode ? "bg-stone-200 text-stone-900 font-bold" : "bg-white/15 text-white font-bold"
                : isLightMode ? "text-stone-500 hover:text-stone-900" : "text-zinc-400 hover:text-white"
            }`}
          >
            Studio
          </button>

          {hasActiveResults && (
            <>
              <button
                onClick={() => onNavigateStep(AppStep.STAKEHOLDER_WEB)}
                className={`px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                  currentStep === AppStep.STAKEHOLDER_WEB
                    ? isLightMode ? "bg-stone-200 text-stone-900 font-bold" : "bg-white/15 text-white font-bold"
                    : isLightMode ? "text-stone-500 hover:text-stone-900" : "text-zinc-400 hover:text-white"
                }`}
                title="View Stakeholder Constellation Web"
              >
                Stakeholders
              </button>

              <button
                onClick={() => onNavigateStep(AppStep.JOURNEY)}
                className={`px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                  currentStep === AppStep.JOURNEY
                    ? isLightMode ? "bg-stone-200 text-stone-900 font-bold" : "bg-white/15 text-white font-bold"
                    : isLightMode ? "text-stone-500 hover:text-stone-900" : "text-zinc-400 hover:text-white"
                }`}
              >
                Journey
              </button>

              <button
                onClick={() => onNavigateStep(AppStep.REFLECTION)}
                className={`px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                  currentStep === AppStep.REFLECTION
                    ? isLightMode ? "bg-stone-200 text-stone-900 font-bold" : "bg-white/15 text-white font-bold"
                    : isLightMode ? "text-stone-500 hover:text-stone-900" : "text-zinc-400 hover:text-white"
                }`}
                title="Review Things to Consider & Reflect"
              >
                Things to Consider
              </button>

              <button
                onClick={() => onNavigateStep(AppStep.EXPORT)}
                className={`px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                  currentStep === AppStep.EXPORT
                    ? isLightMode ? "bg-stone-200 text-stone-900 font-bold" : "bg-white/15 text-white font-bold"
                    : isLightMode ? "text-stone-500 hover:text-stone-900" : "text-zinc-400 hover:text-white"
                }`}
              >
                Dossier
              </button>
            </>
          )}

          <button
            onClick={() => onNavigateStep(AppStep.NEURONS)}
            className={`px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider transition-colors flex items-center gap-1 cursor-pointer ${
              currentStep === AppStep.NEURONS
                ? isLightMode
                  ? "bg-[#D9534F] text-white font-bold"
                  : "bg-[#FF4D4D] text-white font-bold"
                : isLightMode ? "text-stone-600 hover:text-stone-900" : "text-zinc-400 hover:text-white"
            }`}
          >
            <Network className="w-3 h-3 text-[#D9534F] dark:text-[#FF4D4D]" />
            <span>Neurons</span>
            <span className="text-[9px] px-1.5 py-0.2 rounded bg-black/10 dark:bg-white/10 font-bold">Litmap</span>
          </button>
        </div>
      </div>

      {/* Right Controls: Stored Sessions, Neurons shortcut, Theme Toggle */}
      <div className="flex items-center gap-2">
        {/* Reflect & Recalibrate Workspace Button */}
        {hasActiveResults && onOpenReflectionDrawer && (
          <button
            onClick={onOpenReflectionDrawer}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider border transition-all cursor-pointer shadow-sm ${
              isRecalibratedApplied
                ? isLightMode ? "bg-emerald-100 text-emerald-900 border-emerald-300 font-bold" : "bg-emerald-950/70 text-emerald-300 border-emerald-600/50 font-bold"
                : isLightMode ? "bg-white border-stone-200 hover:bg-stone-100 text-stone-800" : "bg-white/5 border-white/10 hover:bg-white/10 text-white"
            }`}
            title="Open Moral Reflection & Recalibration Workspace"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">Reflect</span>
            {reflectionNotesCount && reflectionNotesCount > 0 ? (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                isLightMode ? "bg-emerald-600 text-white" : "bg-emerald-400 text-black font-black"
              }`}>
                {reflectionNotesCount}
              </span>
            ) : null}
          </button>
        )}

        {/* Save Session CTA button if active results and on export view */}
        {hasActiveResults && onOpenStoreModal && (
          <button
            onClick={onOpenStoreModal}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm ${
              isLightMode
                ? "bg-[#D9534F] text-white hover:bg-[#C94743]"
                : "bg-[#FF4D4D] text-white hover:bg-[#E03A3A]"
            }`}
            title="Store this session with email terms"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Store Session</span>
          </button>
        )}

        {/* Neurons Mobile button */}
        <button
          onClick={() => onNavigateStep(AppStep.NEURONS)}
          className={`sm:hidden p-2 rounded-full border transition-colors ${
            currentStep === AppStep.NEURONS
              ? isLightMode ? "bg-[#D9534F] text-white" : "bg-[#FF4D4D] text-white"
              : isLightMode ? "bg-white border-stone-200 text-stone-700" : "bg-white/5 border-white/15 text-white"
          }`}
          title="Open Neurons Litmap"
        >
          <Network className="w-4 h-4" />
        </button>

        {/* Stored Sessions Drawer button */}
        <button
          onClick={onOpenSavedDrawer}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider border transition-all cursor-pointer ${
            isLightMode
              ? "bg-white border-stone-200 hover:bg-stone-100 text-stone-700 shadow-sm"
              : "bg-white/5 border-white/10 hover:bg-white/10 text-zinc-300"
          }`}
          title="View your stored sessions"
        >
          <Database className="w-3.5 h-3.5 text-[#D9534F]" />
          <span className="hidden sm:inline">Stored</span>
          {storedCount > 0 && (
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                isLightMode ? "bg-[#D9534F] text-white" : "bg-[#FF4D4D] text-white"
              }`}
            >
              {storedCount}
            </span>
          )}
        </button>

        {/* Softer Light / Stark Dark Mode Switcher */}
        <button
          onClick={toggleThemeMode}
          className={`p-2 rounded-full border transition-all duration-300 cursor-pointer flex items-center justify-center ${
            isLightMode
              ? "bg-white border-stone-200 text-amber-600 hover:bg-amber-50 shadow-sm"
              : "bg-white/5 border-white/15 text-yellow-400 hover:bg-white/10"
          }`}
          title={isLightMode ? "Switch to Stark Dark Mode" : "Switch to Soft Light Mode"}
          aria-label="Toggle theme mode"
        >
          {isLightMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
