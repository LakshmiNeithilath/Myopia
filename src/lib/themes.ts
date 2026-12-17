export interface MyopiaTheme {
  id: string;
  name: string;
  bgColor: string;
  cardBg: string;
  accentText: string;
  accentBg: string; // for pill backgrounds
  accentHover: string;
  fontSans: string;
  fontDisplay: string;
  fontMono: string;
  borderRadius: string; // Tailwind class
  innerRadius: string;  // Tailwind class
  borderColor: string;
  cardBorder: string;
  textColor: string;
  mutedTextColor: string;
  threeColor1: number; // Hex number for WebGL
  threeColor2: number; // Hex number for WebGL
  isMono: boolean;
  edgeLabel: string;
  isLightMode: boolean;
}

export function getThemeByPov(povId: string, isLightMode = false): MyopiaTheme {
  const cleanId = (povId || "").toLowerCase();

  if (cleanId.includes("future") || cleanId.includes("acceleration")) {
    // Direction 1: Chrono-Vector Terminal
    return {
      id: "chrono",
      name: "Chrono-Vector Terminal",
      bgColor: isLightMode ? "bg-[#F3F7FA]" : "bg-[#030a1b]", // Softer airy slate-blue in light mode
      cardBg: isLightMode ? "bg-[#FFFFFF]/95" : "bg-[#081530]",
      accentText: isLightMode ? "text-[#0284C7]" : "text-[#00E5FF]",
      accentBg: isLightMode ? "bg-[#0284C7]/10 border-[#0284C7]/30" : "bg-[#00E5FF]/10 border-[#00E5FF]/30",
      accentHover: isLightMode ? "hover:border-[#0284C7]/60" : "hover:border-[#00FFAA]/50",
      fontSans: "font-mono",
      fontDisplay: "font-grotesk",
      fontMono: "font-mono",
      borderRadius: "rounded-none",
      innerRadius: "rounded-none",
      borderColor: isLightMode ? "border-[#0284C7]/20" : "border-[#00E5FF]/20",
      cardBorder: isLightMode ? "border-slate-200 shadow-sm" : "border-[#00E5FF]/20",
      textColor: isLightMode ? "text-slate-900" : "text-white",
      mutedTextColor: isLightMode ? "text-slate-600" : "text-slate-400",
      threeColor1: isLightMode ? 0x0284c7 : 0x00e5ff,
      threeColor2: isLightMode ? 0x0ea5e9 : 0x00ffaa,
      isMono: true,
      edgeLabel: "VECTOR TRACE",
      isLightMode
    };
  }

  if (cleanId.includes("ecological") || cleanId.includes("stewardship") || cleanId.includes("nature") || cleanId.includes("bio")) {
    // Direction 2: Biophilic Biosphere Canvas
    return {
      id: "biophilic",
      name: "Biophilic Biosphere Canvas",
      bgColor: isLightMode ? "bg-[#F2F7F4]" : "bg-[#020e09]", // Gentle sage parchment in light mode
      cardBg: isLightMode ? "bg-[#FFFFFF]/95" : "bg-[#061b11]",
      accentText: isLightMode ? "text-[#059669]" : "text-[#00FFAA]",
      accentBg: isLightMode ? "bg-[#059669]/10 border-[#059669]/25" : "bg-[#00FFAA]/10 border-[#00FFAA]/25",
      accentHover: isLightMode ? "hover:border-[#059669]/60" : "hover:border-[#86EFAC]/50",
      fontSans: "font-jakarta",
      fontDisplay: "font-outfit",
      fontMono: "font-mono",
      borderRadius: "rounded-[32px]",
      innerRadius: "rounded-[24px]",
      borderColor: isLightMode ? "border-[#059669]/20" : "border-[#00FFAA]/15",
      cardBorder: isLightMode ? "border-emerald-100 shadow-sm" : "border-[#00FFAA]/15",
      textColor: isLightMode ? "text-emerald-950" : "text-white",
      mutedTextColor: isLightMode ? "text-emerald-800/80" : "text-emerald-400/80",
      threeColor1: isLightMode ? 0x059669 : 0x00ffaa,
      threeColor2: isLightMode ? 0x10b981 : 0x86efac,
      isMono: false,
      edgeLabel: "BIOME REACTION",
      isLightMode
    };
  }

  if (cleanId.includes("ancestral") || cleanId.includes("justice") || cleanId.includes("history") || cleanId.includes("ancestor")) {
    // Direction 3: Lithic Codex Interface
    return {
      id: "lithic",
      name: "Lithic Codex Interface",
      bgColor: isLightMode ? "bg-[#FAF6F0]" : "bg-[#160b05]", // Softer warm alabaster in light mode
      cardBg: isLightMode ? "bg-[#FFFFFF]/95" : "bg-[#25150c]",
      accentText: isLightMode ? "text-[#D97706]" : "text-[#FFB000]",
      accentBg: isLightMode ? "bg-[#D97706]/10 border-[#D97706]/30" : "bg-[#FFB000]/10 border-[#FFB000]/30",
      accentHover: isLightMode ? "hover:border-[#D97706]/60" : "hover:border-[#FF4D4D]/50",
      fontSans: "font-sans",
      fontDisplay: "font-cinzel",
      fontMono: "font-mono",
      borderRadius: "rounded-lg",
      innerRadius: "rounded-md",
      borderColor: isLightMode ? "border-[#D97706]/20" : "border-[#FFB000]/20",
      cardBorder: isLightMode ? "border-amber-100 shadow-sm" : "border-[#FFB000]/20",
      textColor: isLightMode ? "text-amber-950" : "text-white",
      mutedTextColor: isLightMode ? "text-amber-800/80" : "text-amber-300/80",
      threeColor1: isLightMode ? 0xd97706 : 0xffb000,
      threeColor2: isLightMode ? 0xe05a47 : 0xff4d4d,
      isMono: false,
      edgeLabel: "LITHIC RECORD",
      isLightMode
    };
  }

  // Direction 4: Quantum Oscillation Deck (Default / Universal)
  return {
    id: "quantum",
    name: "Quantum Oscillation Deck",
    bgColor: isLightMode ? "bg-[#F8F6F1]" : "bg-[#000000]",
    cardBg: isLightMode ? "bg-[#FFFFFF]/95" : "bg-[#0A0A0A]",
    accentText: isLightMode ? "text-[#E05A47]" : "text-[#00E5FF]",
    accentBg: isLightMode ? "bg-[#E05A47]/10 border-[#E05A47]/30" : "bg-[#00E5FF]/10 border-[#00E5FF]/40",
    accentHover: isLightMode ? "hover:border-[#E05A47]/60" : "hover:border-[#FF4D4D]/60",
    fontSans: "font-grotesk",
    fontDisplay: "font-syne",
    fontMono: "font-mono",
    borderRadius: "rounded-[2px]",
    innerRadius: "rounded-sm",
    borderColor: isLightMode ? "border-stone-300/70" : "border-white/10",
    cardBorder: isLightMode ? "border-stone-200 shadow-sm" : "border-white/10",
    textColor: isLightMode ? "text-stone-900" : "text-white",
    mutedTextColor: isLightMode ? "text-stone-600" : "text-zinc-400",
    threeColor1: isLightMode ? 0xe05a47 : 0x00e5ff,
    threeColor2: isLightMode ? 0x0284c7 : 0xff4d4d,
    isMono: true,
    edgeLabel: "QUANTUM WAVE",
    isLightMode
  };
}
