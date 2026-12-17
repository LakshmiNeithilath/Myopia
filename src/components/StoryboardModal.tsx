import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Play, Pause, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { StickmanStory } from "./ConfessionalView";
import { useAppTheme } from "../context/ThemeContext";

interface StoryboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function StoryboardModal({ isOpen, onClose }: StoryboardModalProps) {
  const { isLightMode } = useAppTheme();
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setStep((prev) => {
        const next = prev + 1;
        if (next >= 4) {
          clearInterval(interval);
          onClose(); // Auto-close modal when autoplay completes the 4/4 story sequence!
          return 3;
        }
        return next;
      });
    }, 6500); // 6.5s per act

    return () => clearInterval(interval);
  }, [isOpen, isPlaying, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 select-none">
        {/* Backdrop glass blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className={`absolute inset-0 cursor-pointer ${
            isLightMode ? "bg-stone-900/60 backdrop-blur-md" : "bg-black/95 backdrop-blur-3xl"
          }`}
          id="storyboard-backdrop-overlay"
        />

        {/* Storyboard Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          className={`relative w-full max-w-2xl border rounded-3xl p-6 md:p-8 shadow-2xl z-20 flex flex-col items-center ${
            isLightMode
              ? "bg-white text-stone-900 border-stone-300 shadow-stone-900/20"
              : "bg-neutral-950 text-white border-white/10"
          }`}
          id="storyboard-card-container"
        >
          {/* Close trigger button */}
          <button
            onClick={onClose}
            className={`absolute top-4 right-4 p-2 rounded-full transition-all cursor-pointer ${
              isLightMode
                ? "text-stone-500 hover:text-stone-950 hover:bg-stone-100"
                : "text-gray-400 hover:text-white bg-white/5 hover:bg-white/10"
            }`}
            title="Close Storyboard"
            id="storyboard-close-btn"
          >
            <X className="w-4 h-4" />
          </button>

          <header className="mb-4 text-center">
            <span className={`text-[10px] tracking-widest font-mono font-bold uppercase block mb-1 ${
              isLightMode ? "text-[#D9534F]" : "text-[#FF4D4D]"
            }`}>
              Deep-Time Cognitive Storyboard
            </span>
            <h3 className={`text-xl font-display font-bold mb-1.5 ${
              isLightMode ? "text-stone-900" : "text-white"
            }`}>
              The Journey of Moral Imagination
            </h3>
            <p className={`text-xs max-w-md mx-auto leading-relaxed ${
              isLightMode ? "text-stone-700 font-medium" : "text-gray-400"
            }`}>
              Study the chronological progression from shortsighted myopia [extreme short-sightedness] to an awakened empathy for future generations, ancestral lines, and nature.
            </p>
          </header>

          {/* Stickman Story Component wrapper */}
          <div className="w-full">
            <StickmanStory step={step} isLightMode={isLightMode} />
          </div>

          {/* Full Player Control Hub */}
          <div className={`flex flex-col items-center gap-4 mt-6 w-full border-t pt-5 ${
            isLightMode ? "border-stone-200" : "border-white/5"
          }`}>
            {/* Timeline Progress Slider capsules */}
            <div className="flex items-center gap-3.5 w-full max-w-xs justify-center mb-1">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setStep(idx);
                    setIsPlaying(false);
                  }}
                  className={`h-2.5 rounded-full transition-all duration-300 relative cursor-pointer ${
                    step === idx 
                      ? isLightMode ? "w-8 bg-[#D9534F]" : "w-8 bg-[#FF4D4D]"
                      : isLightMode ? "w-2.5 bg-stone-300 hover:bg-stone-400" : "w-2.5 bg-neutral-800 hover:bg-neutral-600"
                  }`}
                  title={`Act ${idx + 1}`}
                />
              ))}
            </div>

            {/* Main playback control row */}
            <div className="flex items-center gap-6">
              <button
                disabled={step === 0}
                onClick={() => {
                  setStep((prev) => Math.max(0, prev - 1));
                  setIsPlaying(false);
                }}
                className={`p-2 border rounded-full transition-colors ${
                  step === 0 
                    ? "opacity-35 cursor-not-allowed" 
                    : isLightMode
                    ? "bg-stone-100 border-stone-300 text-stone-700 hover:bg-stone-200 cursor-pointer"
                    : "bg-neutral-900 border-white/10 text-zinc-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
                }`}
                title="Previous Act"
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-3.5 rounded-full transition-colors cursor-pointer flex items-center justify-center shadow-lg hover:scale-105 ${
                  isLightMode
                    ? "bg-stone-900 text-white hover:bg-stone-800"
                    : "bg-white text-black hover:bg-neutral-200"
                }`}
                title={isPlaying ? "Pause Autoplay" : "Resume Autoplay"}
              >
                {isPlaying ? (
                  <Pause className={`w-4 h-4 ${isLightMode ? "fill-white" : "fill-black"}`} />
                ) : (
                  <Play className={`w-4 h-4 ${isLightMode ? "fill-white ml-0.5" : "fill-black ml-0.5"}`} />
                )}
              </button>

              <button
                onClick={() => {
                  setStep(0);
                  setIsPlaying(true);
                }}
                className={`p-2 border rounded-full transition-colors cursor-pointer ${
                  isLightMode
                    ? "bg-stone-100 border-stone-300 text-stone-700 hover:bg-stone-200"
                    : "bg-neutral-900 border-white/10 text-zinc-400 hover:text-white hover:bg-neutral-800"
                }`}
                title="Restart Story"
              >
                <RotateCcw className="w-4.5 h-4.5" />
              </button>

              <button
                onClick={() => {
                  if (step === 3) {
                    onClose();
                  } else {
                    setStep((prev) => Math.min(3, prev + 1));
                    setIsPlaying(false);
                  }
                }}
                className={`p-2 border rounded-full transition-colors cursor-pointer ${
                  isLightMode
                    ? "bg-stone-100 border-stone-300 text-stone-700 hover:bg-stone-200"
                    : "bg-neutral-900 border-white/10 text-zinc-400 hover:text-white hover:bg-neutral-800"
                }`}
                title={step === 3 ? "Close Storyboard" : "Next Act"}
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Automated status */}
            {isPlaying && (
              <span className={`text-[9px] font-mono tracking-widest uppercase font-bold animate-pulse ${
                isLightMode ? "text-stone-600" : "text-zinc-500"
              }`}>
                - Autoplay active: Progressing frame in 6.5s -
              </span>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
