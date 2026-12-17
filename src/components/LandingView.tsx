import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Eye, ArrowRight } from "lucide-react";
import { useAppTheme } from "../context/ThemeContext";

interface LandingViewProps {
  onNext: () => void;
}

interface WordItem {
  text: string;
  pIndex: number;
  wordIndex: number;
  isRed?: boolean;
}

export default function LandingView({ onNext }: LandingViewProps) {
  const { isLightMode } = useAppTheme();
  const [wordIndex, setWordIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const paragraphs = [
    "Hi there,",
    "We build everything so fast.",
    "We chase quick wins and hope for the best. But every single choice we make leaves a mark on this world. A mark on the river. A mark on the trees. A mark on kids who aren't even born yet.",
    "This is just a quiet space to stop and think. To ask one question: what will our decisions actually do when we are gone?",
    "Let's look past today. Together.",
    "— A human on the other side of this screen"
  ];

  // Pre-process words with paragraph index and ink type
  const wordsList: WordItem[] = [];
  paragraphs.forEach((p, pIndex) => {
    p.split(" ").forEach((w, wIndex) => {
      wordsList.push({
        text: w,
        pIndex,
        wordIndex: wIndex,
        isRed: false
      });
    });
  });

  const totalWords = wordsList.length;

  // Typist animation engine with organic human-like delays
  useEffect(() => {
    if (wordIndex >= totalWords) {
      setIsFinished(true);
      return;
    }

    const currentWord = wordsList[wordIndex];
    let wordDelay = 95; // Base typing frequency per word

    // Contextual pauses based on punctuation
    const wordVal = currentWord.text;
    if (wordVal.endsWith(".") || wordVal.endsWith(":") || wordVal.endsWith("!")) {
      wordDelay = 420;
    } else if (wordVal.endsWith(",")) {
      wordDelay = 220;
    }

    // Paragraph transitions get carriage-return slides
    const nextWord = wordsList[wordIndex + 1];
    const isParagraphShift = nextWord && nextWord.pIndex !== currentWord.pIndex;
    if (isParagraphShift) {
      wordDelay = 900;
    }

    const timer = setTimeout(() => {
      setWordIndex((prev) => prev + 1);
    }, wordDelay);

    return () => clearTimeout(timer);
  }, [wordIndex, totalWords]);

  // Command keyboard skip to print whole letter
  const fastForward = () => {
    setWordIndex(totalWords);
    setIsFinished(true);
  };

  return (
    <div
      className={`relative w-full min-h-[100vh] pt-16 overflow-y-auto flex flex-col justify-start items-center px-4 py-12 md:py-16 selection:bg-[#FF4D4D]/20 transition-all duration-700 ${
        isLightMode ? "bg-[#EFE9DF] text-[#1E201E]" : "bg-[#111110] text-[#EBEBE8]"
      }`}
    >
      
      {/* Aesthetic Lamp light drop glow on desk */}
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[300px] bg-radial filter blur-3xl pointer-events-none ${
          isLightMode ? "from-[#E8DFD0]/40 to-transparent" : "from-[#F5E6CC]/5 to-transparent"
        }`}
      />

      {/* Font loaders for pure special Elite/Courier styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .typewriter-sheet {
          font-family: 'Courier Prime', 'Courier New', Courier, monospace;
          background-image: 
            radial-gradient(circle at 50% 50%, rgba(255,255,255,0.15) 1px, transparent 1px),
            linear-gradient(to right, rgba(230,220,200,0.06) 1px, transparent 1px);
          background-size: 8px 8px, 100% 100%;
        }
      `}</style>

      {/* Top action header for branding, no sound toggle */}
      <header className="w-full max-w-3xl flex justify-between items-center mb-10 z-10 text-[10px] font-mono tracking-widest text-[#7E7E7A] uppercase">
        <div className="flex items-center gap-3">
          <Eye className="w-4 h-4 text-[#FF4D4D]" />
        </div>
      </header>

      {/* Paper Container Desk Wrapper */}
      <div className="relative w-full max-w-2xl z-10 transition-transform duration-500 hover:scale-[1.01]">
        
        {/* Shadow stack mimicking nested physical sheets */}
        <div className="absolute inset-0 bg-[#EFECE6] rounded-[2px] shadow-2xl origin-bottom translate-y-2 rotate-1 scale-[0.99] opacity-45 pointer-events-none" />
        <div className="absolute inset-0 bg-[#F4F1EA] rounded-[2px] shadow-xl origin-bottom translate-y-1 -rotate-[0.5deg] scale-[0.995] opacity-75 pointer-events-none" />

        {/* The active top typing letter paper */}
        <div className="typewriter-sheet relative w-full bg-[#FAF7F0] text-[#1E201E] px-8 md:px-14 py-12 md:py-16 rounded-[1px] border border-[#DDD9CE] shadow-2xl overflow-hidden min-h-[580px] flex flex-col justify-between">
          
          {/* Faint Red Margin Guideline bar */}
          <div className="absolute top-0 left-6 md:left-10 w-[1px] h-full bg-[#FF4D4D]/20 mix-blend-multiply pointer-events-none" />

          {/* Typewriter text display */}
          <div className="space-y-6 text-sm md:text-base leading-relaxed tracking-wide font-medium relative z-10 pl-4 md:pl-2">
            
            {/* Split rendered paragraphs */}
            {paragraphs.map((origP, pIdx) => {
              // Extract typed words that belong to this paragraph
              const visibleWords = wordsList.filter((w, globalIdx) => w.pIndex === pIdx && globalIdx < wordIndex);
              
              // If there are no words typed in this paragraph yet, we skip rendering to keep the spacing authentic
              if (visibleWords.length === 0 && wordIndex < (wordsList.find(w => w.pIndex === pIdx)?.wordIndex || 0)) {
                return null;
              }

              // Determine if cursor belongs inside this paragraph
              const isCurrentlyTypingInP = wordsList[wordIndex]?.pIndex === pIdx;

              return (
                <p key={pIdx} className="break-words font-medium text-[#1A1A18] whitespace-pre-wrap select-none">
                  {visibleWords.map(w => w.text).join(" ")}
                  {isCurrentlyTypingInP && (
                    <motion.span 
                      animate={{ opacity: [1, 0] }}
                      transition={{ repeat: Infinity, duration: 0.6 }}
                      className="inline-block w-2.5 h-4.5 bg-[#1E201E] ml-1.5 align-middle"
                    />
                  )}
                </p>
              );
            })}
          </div>

          {/* Letter Footer watermark or interactive indicators */}
          <div className="mt-12 flex justify-between items-center text-[9px] font-mono tracking-wider text-[#A09888] border-t border-[#E8E2D2] pt-4 select-none relative z-10">
            <div>INDEX REF: SP-MY-2026</div>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D4D] animate-ping" />
              <span>{Math.min(100, Math.round((wordIndex / totalWords) * 100))}% SYNCED</span>
            </div>
          </div>
        </div>
      </div>

      {/* Under-paper Navigation controls */}
      <footer className="w-full max-w-2xl mt-8 flex justify-between items-center z-10 px-2 select-none">
        <div>
          {!isFinished && (
            <button 
              onClick={fastForward}
              className="text-xs font-mono text-[#7E7E7A] hover:text-[#FF4D4D] border-b border-dashed border-[#7E7E7A]/45 hover:border-[#FF4D4D] py-1 cursor-pointer transition-colors"
            >
              Skip typing & sign letter
            </button>
          )}
        </div>

        <AnimatePresence>
          {isFinished && (
            <motion.button
              key="proceed-btn"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onClick={onNext}
              className="px-6 py-3 bg-[#FF4D4D] hover:bg-[#E03A3A] text-white font-sans font-black text-xs tracking-widest uppercase transition-all duration-300 pointer-events-auto hover:tracking-[0.15em] flex items-center gap-2 cursor-pointer shadow-lg shadow-[#FF4D4D]/15 rounded-full"
              style={{ contentVisibility: "auto" }}
            >
              <span>Begin Consult</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </motion.button>
          )}
        </AnimatePresence>
      </footer>
    </div>
  );
}
