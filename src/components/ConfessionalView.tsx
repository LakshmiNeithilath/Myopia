import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Eye, ShieldAlert, Key } from "lucide-react";
import { useAppTheme } from "../context/ThemeContext";

interface ConfessionalViewProps {
  onSubmit: (idea: string, apiKey: string) => void;
  isLoading: boolean;
  isDataReady: boolean;
  onBurstComplete: () => void;
}

export default function ConfessionalView({ 
  onSubmit, 
  isLoading, 
  isDataReady, 
  onBurstComplete 
}: ConfessionalViewProps) {
  const { isLightMode } = useAppTheme();
  const [idea, setIdea] = useState("");
  const [loadingStep, setLoadingStep] = useState(0);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("myopia_api_key") || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;
    setLoadingStep(0);
    onSubmit(idea.trim(), apiKey.trim());
  };

  useEffect(() => {
    if (!isLoading) {
      setLoadingStep(0);
      return;
    }

    const interval = setInterval(() => {
      setLoadingStep((prev) => {
        const next = prev + 1;
        if (next >= 3) clearInterval(interval);
        return next;
      });
    }, 6500);

    return () => clearInterval(interval);
  }, [isLoading]);

  useEffect(() => {
    if (isDataReady) {
      // Let it dwell on the final step a bit so the user can enjoy the text and tree, then transition
      const transitionTimeout = setTimeout(() => {
        onBurstComplete();
      }, 2000); // 2.0 seconds deep transition delay

      return () => clearTimeout(transitionTimeout);
    }
  }, [isDataReady, onBurstComplete]);

  const loadStatements = [
    "Querying 250,000,000 peer-reviewed OpenAlex literature entries...",
    "Reconstructing inverted abstract mappings & vectorizing context...",
    "Synthesizing consensus models across three deep-time frameworks...",
    "Injecting evidence arrays into consequence structures..."
  ];

  return (
    <div
      className={`relative w-full h-[100vh] pt-16 overflow-hidden flex flex-col justify-between p-6 md:p-12 transition-colors duration-500 ${
        isLightMode ? "bg-[#FAF7F2] text-stone-900" : "bg-black text-white"
      }`}
    >
      
      {/* Header element */}
      <header className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-4 sm:gap-0">
        <div className="flex items-center gap-2 select-none">
          <Eye className={`w-5 h-5 ${isLightMode ? "text-[#D9534F]" : "text-[#FF4D4D]"}`} />
          <span className="font-display font-black text-lg tracking-tighter uppercase">MYOPIA</span>
        </div>

        {/* Custom API Key input at top right */}
        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-full border ${
            isLightMode ? "bg-white border-stone-200 shadow-sm" : "bg-white/5 border-white/10"
          }`}
        >
          <Key className="w-3.5 h-3.5 text-stone-400 shrink-0" />
          <input
            type="password"
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              localStorage.setItem("myopia_api_key", e.target.value);
            }}
            placeholder="enter your Gemini API key here"
            className={`bg-transparent text-[10px] font-sans outline-none w-48 transition-all duration-300 focus:placeholder-transparent ${
              isLightMode ? "text-stone-900 placeholder-stone-400" : "text-white placeholder-gray-400"
            }`}
            disabled={isLoading}
            title="Custom Gemini API Key"
          />
        </div>
      </header>

      {/* Confession Column Layout - centered, neat and simple */}
      <div className="relative z-10 max-w-3xl mx-auto w-full my-auto flex flex-col justify-center items-center">
        <AnimatePresence mode="wait">
          {!isLoading ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.6 }}
              className="space-y-10 w-full flex flex-col items-center text-center"
            >
              <div className="space-y-3 flex flex-col items-center">
                <h2 className="text-4xl md:text-5xl font-display font-black tracking-tight leading-tight max-w-xl">
                  What are you proposing to build?
                </h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8 w-full max-w-xl flex flex-col items-center">
                <div className="relative w-full">
                  <input
                    type="text"
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    required
                    placeholder="e.g., setting up a factory near a river, or building a new coastal highway..."
                    className={`w-full bg-transparent border-b pb-4 text-base md:text-lg font-sans tracking-wide outline-none transition-colors focus:placeholder-transparent text-center ${
                      isLightMode
                        ? "border-stone-300 text-stone-900 placeholder-stone-400 focus:border-[#D9534F]"
                        : "border-white/20 text-white placeholder-gray-600 focus:border-[#FF4D4D]"
                    }`}
                    disabled={isLoading}
                  />
                </div>

                 <div className="flex flex-col items-center justify-center gap-4 pt-2">
                  <button
                    type="submit"
                    className={`px-8 py-3.5 border font-display font-bold text-xs tracking-widest uppercase transition-all duration-300 cursor-pointer hover:scale-[1.02] rounded-full shadow-md ${
                      isLightMode
                        ? "border-stone-900 bg-stone-900 text-white hover:bg-stone-800"
                        : "border-white text-white hover:bg-white hover:text-black"
                    }`}
                  >
                    See Long-Term Ripple Effects
                  </button>
                </div>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="loader"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex flex-col items-center text-center space-y-6 w-full max-w-2xl px-4"
            >
              {/* Loader description parameters */}
              <div className="space-y-3 animate-fadeIn duration-500 w-full">
                <span className={`font-mono text-[11px] uppercase tracking-widest animate-pulse block font-black ${
                  isLightMode ? "text-[#D9534F]" : "text-[#FF4D4D]"
                }`}>
                  SEARCHING SYSTEMIC LITERATURE & CONSENSUS
                </span>
                
                <h3 className={`text-sm font-mono max-w-lg mx-auto h-[48px] flex items-center justify-center leading-relaxed px-4 ${
                  isLightMode ? "text-stone-800 font-medium" : "text-gray-300"
                }`}>
                  {isDataReady 
                    ? "Popping short-term blindspots! Restoring deep-time context..." 
                    : loadStatements[Math.min(loadingStep, loadStatements.length - 1)]}
                </h3>

                {/* Larger, immersive, beautiful stickman storyboard of Moral Imagination during load */}
                <StickmanStory step={loadingStep} isLightMode={isLightMode} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}

// Gorgeous hand-sketched animated stickman storyboard of Moral Imagination during load (ENLARGED)
export function StickmanStory({ step, isLightMode = false }: { step: number; isLightMode?: boolean }) {
  const storyFrames = [
    {
      title: "1. Only Looking at Today",
      text: "We often focus only on quick rewards and forget to think about the tomorrow.",
    },
    {
      title: "2. The Falling Dominoes",
      text: "One small choice today can start a quick chain reaction of bad surprises tomorrow.",
    },
    {
      title: "3. Opening Our Eyes",
      text: "We stop to think and care about plants, rivers, wild animals, and future kids.",
    },
    {
      title: "4. Protecting Tomorrow",
      text: "We plant seeds of good decisions to help our beautiful world last for centuries.",
    }
  ];

  const currentFrame = storyFrames[Math.min(step, storyFrames.length - 1)] || storyFrames[0];
  const strokeColor = isLightMode ? "#1C1917" : "#FFFFFF";
  const headFill = isLightMode ? "#FFFFFF" : "#111111";
  const horizonStroke = isLightMode ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.2)";
  const treeStroke = isLightMode ? "#1C1917" : "rgba(255,255,255,0.85)";

  return (
    <div
      className={`w-full max-w-xl rounded-2xl p-6 mx-auto mt-4 flex flex-col items-center space-y-4 relative border transition-colors ${
        isLightMode
          ? "bg-white border-stone-200 text-stone-900 shadow-xl"
          : "bg-neutral-950 border-white/10 text-white shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
      }`}
      id="stickman-story-container"
    >
      <div className={`absolute top-2 left-4 text-[9px] font-mono tracking-widest uppercase font-bold opacity-75 ${
        isLightMode ? "text-[#D9534F]" : "text-[#FF4D4D]"
      }`}>
        Story of Moral Imagination // ACT {step + 1} OF 4
      </div>

      <div
        className={`w-full h-[180px] rounded-xl relative overflow-hidden flex items-center justify-center border ${
          isLightMode ? "bg-[#FAF7F2] border-stone-200" : "bg-black border-white/5"
        }`}
      >
        {/* Blueprint drafting grid */}
        <div 
          className="absolute inset-0 opacity-[0.06] pointer-events-none" 
          style={{
            backgroundImage: isLightMode
              ? "radial-gradient(circle, #000 1.2px, transparent 1.2px)"
              : "radial-gradient(circle, #fff 1.2px, transparent 1.2px)",
            backgroundSize: "14px 14px"
          }}
        />

        <svg
          className={`w-full h-full ${isLightMode ? "text-stone-800" : "text-white"}`}
          viewBox="0 0 500 180"
          fill="none"
        >
          {/* Flat Horizon line */}
          <line x1="20" y1="150" x2="480" y2="150" stroke={horizonStroke} strokeWidth="1" strokeDasharray="3 3" />

          {/* Blindspot blindfold curtain / time curtain */}
          {step < 2 && (
            <motion.line
              x1="240" y1="20" x2="240" y2="150"
              stroke="#FF4D4D"
              strokeWidth="1.2"
              strokeDasharray="2 2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
            />
          )}

          {step < 2 && (
            <text x="245" y="32" fill="#FF4D4D" fontSize="8" fontFamily="monospace" className="opacity-70 font-bold uppercase tracking-widest">
              CHRONOLOGICAL MYOPIA
            </text>
          )}

          {/* STORY SKELETON POSES ACCORDING TO LOAD STEPS */}
          {step === 0 && (
            <>
              {/* Coin */}
              <motion.circle
                cx="160" cy="144" r="5"
                fill="#00ffaa"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              />
              <circle cx="160" cy="144" r="9" stroke="#00ffaa" strokeWidth="0.5" strokeDasharray="1 2" className="animate-spin" />
              <text x="145" y="128" fill={isLightMode ? "#047857" : "#00ffaa"} fontSize="8" fontFamily="monospace" className="font-bold">Surface Coin</text>

              {/* Stickman Walker with Blinking Blind Eye as Head */}
              <g>
                {/* Stickman Outer Head Outline */}
                <circle cx="90" cy="90" r="9" stroke={strokeColor} strokeWidth="1.8" fill={headFill} />
                
                {/* SVG Blinking Horizontal Eye Path */}
                <motion.path
                  d="M 84 90 Q 90 85 96 90 Q 90 95 84 90 Z"
                  stroke="#FF4D4D"
                  strokeWidth="1"
                  fill="none"
                  animate={{
                    d: [
                      "M 84 90 Q 90 85 96 90 Q 90 95 84 90 Z", // Open
                      "M 84 90 Q 90 89 96 90 Q 90 91 84 90 Z", // Blinking closed
                      "M 84 90 Q 90 85 96 90 Q 90 95 84 90 Z"  // Open
                    ]
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    repeatDelay: 1.5,
                    ease: "easeInOut"
                  }}
                />

                {/* Blind Pupil looking left/right blindly inside walker head */}
                <motion.circle
                  cx="90"
                  cy="90"
                  r="1.8"
                  fill={strokeColor}
                  animate={{
                    cx: [90, 87, 93, 90]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    repeatType: "reverse",
                    ease: "easeInOut"
                  }}
                />

                {/* Stickman Body parts */}
                <line x1="90" y1="99" x2="90" y2="125" stroke={strokeColor} strokeWidth="1.8" />
                <line x1="90" y1="105" x2="115" y2="118" stroke={strokeColor} strokeWidth="1.8" />
                <line x1="90" y1="125" x2="75" y2="150" stroke={strokeColor} strokeWidth="1.8" />
                <line x1="90" y1="125" x2="105" y2="150" stroke={strokeColor} strokeWidth="1.8" />
              </g>

              {/* Red focus aura ring representing myopia */}
              <motion.circle
                cx="90"
                cy="90"
                r="45"
                stroke="#FF4D4D"
                strokeWidth="18"
                strokeOpacity="0.06"
                fill="none"
              />
              <circle
                cx="90"
                cy="90"
                r="45"
                stroke="#FF4D4D"
                strokeWidth="0.8"
                strokeDasharray="3 3"
                fill="none"
              />
              <text x="50" y="36" fill="#FF4D4D" fontSize="7.5" fontFamily="monospace" className="opacity-70 font-bold">Immediate Focus Horizon</text>
            </>
          )}

          {step === 1 && (
            <>
              {/* Trigger Plate */}
              <rect x="150" y="147" width="16" height="3" fill="#FF4D4D" />
              <text x="125" y="162" fill="#FF4D4D" fontSize="7.5" fontFamily="monospace" className="font-bold uppercase tracking-tight">Choice Stepped</text>

              {/* Red wire running under ground */}
              <path
                d="M 158 148 L 158 162 L 270 162 L 270 148"
                stroke="#FF4D4D"
                strokeWidth="1.2"
                fill="none"
                strokeDasharray="4 2"
              />

              {/* Stickman grabbing coin with blinking blind head eye */}
              <g>
                <circle cx="140" cy="85" r="9" stroke={strokeColor} strokeWidth="1.8" fill={headFill} />
                
                {/* Blind Eye on grabbing stickman squinting / looking down */}
                <motion.path
                  d="M 134 85 Q 140 81 146 85 Q 140 89 134 85 Z"
                  stroke="#FF4D4D"
                  strokeWidth="1"
                  fill="none"
                  animate={{
                    d: [
                      "M 134 85 Q 140 81 146 85 Q 140 89 134 85 Z", // Squinting
                      "M 134 85 Q 140 84 146 85 Q 140 85 134 85 Z", // Closed
                      "M 134 85 Q 140 81 146 85 Q 140 89 134 85 Z"  // Squinting
                    ]
                  }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    repeatDelay: 1.2
                  }}
                />
                <circle cx="140" cy="85" r="1.5" fill={strokeColor} />
                
                <line x1="140" y1="94" x2="140" y2="122" stroke={strokeColor} strokeWidth="1.8" />
                <line x1="140" y1="102" x2="158" y2="140" stroke={strokeColor} strokeWidth="1.8" />
                <line x1="140" y1="102" x2="130" y2="135" stroke={strokeColor} strokeWidth="1.8" />

                <line x1="140" y1="122" x2="130" y2="150" stroke={strokeColor} strokeWidth="1.8" />
                <line x1="140" y1="122" x2="152" y2="148" stroke={strokeColor} strokeWidth="2.5" />
              </g>

              {/* Falling Domino Cascades */}
              <g transform="rotate(22, 278, 150)">
                <rect x="270" y="90" width="10" height="58" fill="none" stroke={strokeColor} strokeWidth="1.5" />
              </g>
              <g transform="rotate(45, 320, 150)">
                <rect x="312" y="90" width="10" height="58" fill="none" stroke={strokeColor} strokeWidth="1.5" />
              </g>
              <g transform="rotate(78, 362, 150)">
                <rect x="354" y="90" width="10" height="58" fill="#FF4D4D" strokeWidth="1.8" />
              </g>

              {/* Shockwave at the end of domino fall */}
              <motion.circle
                cx="420" cy="115" r="18"
                stroke="#FF4D4D" strokeWidth="0.8" strokeDasharray="1 3"
                animate={{ scale: [1, 1.4, 0.8] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              />

              {/* Wilted system plant far away */}
              <g transform="translate(420, 110)">
                <line x1="0" y1="40" x2="6" y2="4" stroke="#FF4D4D" strokeWidth="1.5" />
                <circle cx="6" cy="4" r="3" fill="#FF4D4D" />
                <text x="-58" y="0" fill="#FF4D4D" fontSize="8" fontFamily="monospace">Unseen Collapse</text>
              </g>
            </>
          )}

          {step === 2 && (
            <>
              {/* Awakened Stickman open arms curious */}
              <g>
                <circle cx="130" cy="85" r="9" stroke={strokeColor} strokeWidth="1.8" fill={headFill} />
                <circle cx="127" cy="83" r="1" fill={strokeColor} />
                <circle cx="133" cy="83" r="1" fill={strokeColor} />
                <path d="M 127 88 Q 130 90 133 88" stroke={strokeColor} strokeWidth="1" fill="none" />

                <line x1="130" y1="94" x2="130" y2="122" stroke={strokeColor} strokeWidth="1.8" />
                <line x1="130" y1="102" x2="105" y2="92" stroke={strokeColor} strokeWidth="1.8" />
                <line x1="130" y1="102" x2="155" y2="92" stroke={strokeColor} strokeWidth="1.8" />

                <line x1="130" y1="122" x2="121" y2="150" stroke={strokeColor} strokeWidth="1.8" />
                <line x1="130" y1="122" x2="139" y2="150" stroke={strokeColor} strokeWidth="1.8" />
              </g>

              {/* Expanding empathy rings */}
              <motion.circle
                cx="130" cy="95" r="1"
                stroke={isLightMode ? "#0284C7" : "#00ffff"} strokeWidth="1.2" fill="none"
                animate={{ r: [10, 240], opacity: [1, 0] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "easeOut" }}
              />
              <motion.circle
                cx="130" cy="95" r="1"
                stroke={isLightMode ? "#059669" : "#00ffaa"} strokeWidth="0.8" strokeDasharray="3 3" fill="none"
                animate={{ r: [5, 180], opacity: [0.8, 0] }}
                transition={{ repeat: Infinity, duration: 2.5, delay: 0.7, ease: "easeOut" }}
              />

              {/* Stakeholder Plant lights up under aura */}
              <g transform="translate(340, 95)">
                <line x1="0" y1="55" x2="5" y2="10" stroke={isLightMode ? "#0284C7" : "#00ffff"} strokeWidth="1.5" />
                <path d="M 5 10 Q 20 -10 15 -25" stroke={isLightMode ? "#059669" : "#00ffaa"} strokeWidth="1.5" fill="none" />
                <circle cx="15" cy="-25" r="3.5" fill={isLightMode ? "#0284C7" : "#00ffff"} />
                <text x="25" y="-15" fill={isLightMode ? "#047857" : "#00ffaa"} fontSize="8" fontFamily="monospace" className="font-bold">Ecosystem Stakeholder</text>
              </g>

              {/* Ancestors specters */}
              <g transform="translate(50, 15) opacity-40">
                <circle cx="20" cy="65" r="5" stroke="#94A3B8" strokeWidth="1" strokeDasharray="1 1" />
                <line x1="20" y1="70" x2="20" y2="90" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 1" />
                <line x1="20" y1="90" x2="14" y2="110" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 1" />
                <line x1="20" y1="90" x2="26" y2="110" stroke="#94A3B8" strokeWidth="1" strokeDasharray="2 1" />
                <text x="5" y="52" fill="#94A3B8" fontSize="7.5" fontFamily="monospace">Historic Wisdom</text>
              </g>
            </>
          )}

          {step === 3 && (
            <>
              {/* Watering Stickman */}
              <g>
                <circle cx="110" cy="92" r="9" stroke={strokeColor} strokeWidth="1.8" fill={headFill} />
                <line x1="110" y1="101" x2="120" y2="128" stroke={strokeColor} strokeWidth="1.8" />
                <line x1="110" y1="106" x2="135" y2="112" stroke={strokeColor} strokeWidth="1.8" strokeDasharray="2 1" />
                <line x1="120" y1="128" x2="108" y2="150" stroke={strokeColor} strokeWidth="1.8" />
                <line x1="120" y1="128" x2="128" y2="150" stroke={strokeColor} strokeWidth="1.8" />
              </g>

              {/* Watering can dripping */}
              <g transform="translate(132, 108)">
                <path d="M 0 0 L 12 0 L 14 10 L 2 10 Z" fill="none" stroke={strokeColor} strokeWidth="1.2" />
                <motion.line
                  x1="16" y1="3" x2="20" y2="24"
                  stroke={isLightMode ? "#0284C7" : "#00ffff"} strokeWidth="1.5" strokeDasharray="2 3"
                  animate={{ strokeDashoffset: [0, 8] }}
                  transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
                />
              </g>

              {/* Sprout seed glow */}
              <circle cx="152" cy="148" r="3" fill="#00ffaa" className="animate-ping" />

              {/* Flourishing branch tree */}
              <g transform="translate(320, 150)">
                <line x1="0" y1="0" x2="0" y2="-75" stroke={treeStroke} strokeWidth="3" />
                <path d="M 0 -45 Q -25 -65 -40 -60" stroke={treeStroke} strokeWidth="2.2" fill="none" />
                <path d="M 0 -58 Q 30 -75 48 -68" stroke={treeStroke} strokeWidth="1.8" fill="none" />
                
                {/* Micro green leaf clusters */}
                <circle cx="-40" cy="-60" r="11" fill="none" stroke={isLightMode ? "#059669" : "#00ffaa"} strokeWidth="1" />
                <circle cx="48" cy="-68" r="14" fill="none" stroke={isLightMode ? "#0284C7" : "#00ffff"} strokeWidth="1" />
                <circle cx="0" cy="-100" r="18" fill="none" stroke={isLightMode ? "#059669" : "#00ffaa"} strokeWidth="1" strokeDasharray="2 2" />

                {/* Little descendants on swing */}
                <line x1="-24" y1="-52" x2="-24" y2="-15" stroke={strokeColor} strokeWidth="0.8" />
                <g transform="translate(-24, -15)">
                  <circle cx="0" cy="-15" r="4.5" stroke={strokeColor} strokeWidth="1.2" fill={headFill} />
                  <line x1="0" y1="-10.5" x2="0" y2="-1" stroke={strokeColor} strokeWidth="1.2" />
                  <line x1="0" y1="-1" x2="5" y2="6" stroke={strokeColor} strokeWidth="1.2" />
                </g>

                <text x="22" y="-102" fill={isLightMode ? "#047857" : "#00ffaa"} fontSize="8.5" fontFamily="monospace" className="font-bold tracking-tight">FLOURISHING</text>
                <text x="22" y="-92" fill={isLightMode ? "#047857" : "#00ffaa"} fontSize="8.5" fontFamily="monospace" className="font-bold tracking-tight">LEGACY</text>
              </g>
            </>
          )}
        </svg>
      </div>

      <div className="text-center px-4">
        <h4 className={`text-xs font-mono font-bold uppercase tracking-widest ${
          isLightMode ? "text-[#D9534F]" : "text-[#FF4D4D]"
        }`}>
          {currentFrame.title}
        </h4>
        <p className={`text-[12px] font-sans mt-1.5 max-w-[420px] mx-auto leading-relaxed h-[36px] ${
          isLightMode ? "text-stone-700 font-medium" : "text-gray-400"
        }`}>
          {currentFrame.text}
        </p>
      </div>
    </div>
  );
}
