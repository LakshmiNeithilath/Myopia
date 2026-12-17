import { motion } from "motion/react";
import { ShieldX, RotateCcw } from "lucide-react";

interface DataVoidProps {
  idea: string;
  onReset: () => void;
}

export default function DataVoid({ idea, onReset }: DataVoidProps) {
  return (
    <div className="relative w-full h-[100vh] bg-[#000000] text-white flex flex-col justify-between p-8 md:p-12 overflow-hidden select-none">
      
      {/* Structural margins */}
      <header className="relative flex justify-between items-center pointer-events-none">
        <span className="font-mono text-xs text-[#FF4D4D] tracking-tighter uppercase font-bold">SYSTEM HALTED</span>
        <span className="font-mono text-[9px] text-gray-500">CODE: EXX-00-VOID</span>
      </header>

      {/* Main warning container */}
      <div className="max-w-xl mx-auto text-center my-auto flex flex-col items-center justify-center space-y-10">
        
        {/* Pulsating pierce red core */}
        <div className="relative flex items-center justify-center w-24 h-24">
          <div className="absolute w-12 h-12 bg-[#FF4D4D]/25 rounded-full animate-ping" />
          <div className="absolute w-8 h-8 bg-[#FF4D4D]/50 rounded-full animate-pulse" />
          <div className="relative w-4 h-4 bg-[#FF4D4D] rounded-full" />
        </div>

        <div className="space-y-4">
          <span className="font-mono text-xs text-[#FF4D4D] uppercase tracking-widest block">
            THE DATA DATA VOID
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-medium tracking-tight text-white">
            "{idea}"
          </h2>
          <p className="font-mono text-xs text-gray-400 leading-relaxed max-w-md mx-auto">
            SYSTEM CRITICAL HALT. Scanned 250,000,000 scientific works. Found <span className="text-[#FF4D4D] font-bold">zero verified peer-reviewed research</span> on this proposal.
          </p>
        </div>

        <div className="p-5 border border-[#FF4D4D]/30 bg-red-950/20 max-w-md rounded-2xl">
          <p className="font-sans text-xs text-[#FF4D4D] leading-relaxed text-left flex gap-3">
            <ShieldX className="w-5 h-5 shrink-0" />
            <span>
              <strong>You are building in the darkness.</strong> Since no research exists, society becomes your unconsented live laboratory. There is no baseline safety context for this idea.
            </span>
          </p>
        </div>

        <button
          onClick={onReset}
          className="px-6 py-3.5 border border-[#FF4D4D] text-[#FF4D4D] hover:bg-[#FF4D4D] hover:text-white font-display font-medium text-xs tracking-widest uppercase transition-all duration-300 pointer-events-auto flex items-center gap-2 rounded-full"
        >
          <RotateCcw className="w-4 h-4" /> Propose Another Construct
        </button>
      </div>

      {/* Footer rails */}
      <footer className="relative flex justify-between items-center text-[10px] font-mono text-gray-600">
        <div>LIVE PROXY // COGNITIVE HAZARD</div>
        <div>NO DATA RECORDED</div>
      </footer>
    </div>
  );
}
