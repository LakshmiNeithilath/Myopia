import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TheoryOfChangeData, TheoryOfChangeNode } from "../types";
import { MyopiaTheme } from "../lib/themes";
import { Scale, ArrowRight, ShieldAlert, Sparkles, BookOpen, Layers, CheckCircle2, ChevronRight, X } from "lucide-react";

interface TheoryOfChangeVisualProps {
  data?: TheoryOfChangeData;
  theme: MyopiaTheme;
  povStance?: string;
  onModalToggle?: (open: boolean) => void;
}

export default function TheoryOfChangeVisual({ data, theme, povStance, onModalToggle }: TheoryOfChangeVisualProps) {
  const isLightMode = Boolean(theme.isLightMode);
  const [activeStage, setActiveStage] = useState<"inputs" | "activities" | "outputs" | "outcomes" | "systemicImpact">("inputs");
  const [selectedNode, setSelectedNode] = useState<{ node: TheoryOfChangeNode; stageName: string } | null>(null);

  // Fallback defaults if data is still generating
  const toc: TheoryOfChangeData = data || {
    policyLeveragePoint: "Leverage Point 3: Structure of Information Flows & Long-Term Risk Transparency",
    inputs: [
      {
        label: "Statutory Capital Allocation",
        description: "Public R&D subsidies and municipal bond covenants directing technology deployment.",
        policyLever: "Statutory ring-fencing of deployment funds",
        citation: "Systemic Public Governance Review (2024)"
      },
      {
        label: "Baseline Environmental Telemetry",
        description: "Independent multi-sensor monitoring grids assessing regional carrying capacities.",
        policyLever: "Open-access data mandates for environmental baselines",
        citation: "Ecosystem Governance Monograph (2023)"
      }
    ],
    activities: [
      {
        label: "Precautionary Technology Audits",
        description: "Independent 50-year horizon scanning conducted before operational licensing.",
        policyLever: "Mandatory intergenerational impact statements",
        citation: "Technology Assessment Frameworks (2024)"
      },
      {
        label: "Civic Deliberation Chambers",
        description: "Convening affected municipal and biospheric community councils with binding sign-off authority.",
        policyLever: "Quorum voting rights for local watershed councils",
        citation: "Democratic Systems Journal (2022)"
      }
    ],
    outputs: [
      {
        label: "Statutory Extraction Ceilings",
        description: "Codified maximum water, energy, and material throughput limits enforced in real-time.",
        policyLever: "Dynamic automated throttles tied to seasonal river baseflow",
        citation: "Resource Management Directives (2024)"
      },
      {
        label: "Open Architectural Standards",
        description: "Mandatory public access to hardware telemetry and open API interfaces.",
        policyLever: "Anti-lock-in licensing requirements",
        citation: "Digital Commons Governance (2023)"
      }
    ],
    outcomes: [
      {
        label: "Institutional Friction Reduction",
        description: "Harmonized regulatory oversight eliminating multi-jurisdictional enforcement loopholes.",
        policyLever: "Unified inter-agency monitoring authority",
        citation: "Regulatory Harmonization Report (2023)"
      },
      {
        label: "Municipal Sovereignty Shield",
        description: "Public utilities retain independent operational autonomy without proprietary vendor capture.",
        policyLever: "Public right-to-repair and source-code escrow",
        citation: "Civic Infrastructure Review (2024)"
      }
    ],
    systemicImpact: [
      {
        label: "Deep-Time Intergenerational Equity",
        description: "Decisions preserve biological buffers and policy freedom for descendants across 100+ years.",
        policyLever: "Permanent Constitutional Guardianship of the Future",
        citation: "Future Generations Law & Ethics (2024)"
      }
    ]
  };

  const stages: Array<{ id: "inputs" | "activities" | "outputs" | "outcomes" | "systemicImpact"; label: string; step: string; items: TheoryOfChangeNode[]; color: string }> = [
    { id: "inputs", label: "Inputs & Levers", step: "01", items: toc.inputs || [], color: "from-sky-500/20 to-sky-500/5" },
    { id: "activities", label: "Institutional Actions", step: "02", items: toc.activities || [], color: "from-indigo-500/20 to-indigo-500/5" },
    { id: "outputs", label: "Direct Outputs", step: "03", items: toc.outputs || [], color: "from-emerald-500/20 to-emerald-500/5" },
    { id: "outcomes", label: "Mid-Term Outcomes", step: "04", items: toc.outcomes || [], color: "from-amber-500/20 to-amber-500/5" },
    { id: "systemicImpact", label: "Deep-Time Impact", step: "05", items: toc.systemicImpact || [], color: "from-rose-500/20 to-rose-500/5" },
  ];

  const currentStageData = stages.find((s) => s.id === activeStage) || stages[0];

  const handleOpenDetail = (node: TheoryOfChangeNode, stageName: string) => {
    setSelectedNode({ node, stageName });
    onModalToggle?.(true);
  };

  const handleCloseDetail = () => {
    setSelectedNode(null);
    onModalToggle?.(false);
  };

  return (
    <div className={`relative w-full min-h-[100vh] flex flex-col justify-between p-6 md:p-12 overflow-y-auto transition-all duration-700 ${theme.bgColor} ${theme.fontSans}`}>
      
      {/* Header Container */}
      <div className="max-w-6xl mx-auto w-full pt-16 sm:pt-12 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-6 border-stone-200 dark:border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[10px] tracking-widest uppercase font-mono font-bold flex items-center gap-1.5 ${theme.accentText}`}>
                <Scale className="w-3.5 h-3.5" /> Model IV · Policy Transformation Architecture
              </span>
            </div>
            <h2 className={`text-3xl md:text-5xl font-black tracking-tight ${isLightMode ? "text-stone-900" : "text-white"} ${theme.fontDisplay}`}>
              Theory of Change Pathway
            </h2>
            {povStance && (
              <p className={`text-xs md:text-sm italic font-mono max-w-2xl leading-relaxed mt-2 pl-3 border-l-2 ${
                isLightMode ? "text-stone-700 border-stone-300 font-medium" : "text-gray-400 border-white/10"
              }`}>
                "{povStance}"
              </p>
            )}
          </div>

          {/* Donella Meadows Leverage Point Highlight Card */}
          <div className={`p-4 rounded-2xl border max-w-md ${
            isLightMode ? "bg-white border-stone-300 shadow-sm" : "bg-neutral-900/80 border-white/10"
          }`}>
            <span className={`text-[9px] font-mono uppercase tracking-widest block font-extrabold mb-1 ${theme.accentText}`}>
              ★ Policy Leverage Point (Donella Meadows):
            </span>
            <p className={`text-xs font-semibold leading-snug ${isLightMode ? "text-stone-900" : "text-white"}`}>
              {toc.policyLeveragePoint}
            </p>
          </div>
        </div>

        {/* Causal Step Pipeline Bar */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {stages.map((stage) => {
            const isActive = stage.id === activeStage;
            return (
              <button
                key={stage.id}
                onClick={() => setActiveStage(stage.id)}
                className={`p-3.5 rounded-2xl border transition-all duration-300 text-left cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? isLightMode
                      ? "bg-white border-stone-900 shadow-md ring-2 ring-stone-900/10"
                      : "bg-white/10 border-white text-white ring-2 ring-white/20"
                    : isLightMode
                    ? "bg-stone-50/80 border-stone-200 text-stone-600 hover:bg-stone-100"
                    : "bg-neutral-950 border-white/5 text-zinc-400 hover:bg-white/5"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className={`text-[9.5px] font-mono font-black ${isActive ? theme.accentText : "text-stone-400 dark:text-zinc-500"}`}>
                    STAGE {stage.step}
                  </span>
                  {isActive && <CheckCircle2 className={`w-3.5 h-3.5 ${theme.accentText}`} />}
                </div>
                <span className={`text-xs font-display font-bold uppercase tracking-tight leading-tight ${
                  isActive ? (isLightMode ? "text-stone-900 font-black" : "text-white") : ""
                }`}>
                  {stage.label}
                </span>
                <span className="text-[10px] font-mono opacity-60 mt-1">
                  {stage.items.length} {stage.items.length === 1 ? "lever" : "levers"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Stage Detail Cards Grid */}
      <div className="max-w-6xl mx-auto w-full flex-1 mb-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b pb-2 border-stone-200 dark:border-white/10">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-mono font-bold uppercase ${theme.accentText}`}>
                [Stage {currentStageData.step}]
              </span>
              <h3 className={`text-lg font-display font-black tracking-tight ${isLightMode ? "text-stone-900" : "text-white"}`}>
                {currentStageData.label} Governance Mechanisms
              </h3>
            </div>
            <span className="text-xs font-mono text-stone-500">
              Click any policy lever to inspect legislative details
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentStageData.items.map((node, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.01 }}
                onClick={() => handleOpenDetail(node, currentStageData.label)}
                className={`p-5 rounded-2xl border cursor-pointer transition-all duration-300 shadow-sm flex flex-col justify-between ${
                  isLightMode
                    ? "bg-white hover:bg-stone-50 border-stone-300 hover:border-stone-400 text-stone-900"
                    : "bg-neutral-900/90 hover:bg-neutral-800 border-white/10 hover:border-white/20 text-white"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="font-display font-bold text-base leading-snug">
                      {node.label}
                    </h4>
                    <ChevronRight className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                  </div>
                  <p className={`text-xs leading-relaxed line-clamp-3 mb-4 ${
                    isLightMode ? "text-stone-700 font-medium" : "text-zinc-300"
                  }`}>
                    {node.description}
                  </p>
                </div>

                {node.policyLever && (
                  <div className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                    isLightMode ? "bg-amber-50/60 border-amber-200 text-amber-950" : "bg-amber-950/20 border-amber-500/30 text-amber-300"
                  }`}>
                    <Scale className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                    <span className="text-[11px] font-mono font-bold truncate">
                      Lever: {node.policyLever}
                    </span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Deep Detail Modal */}
      <AnimatePresence>
        {selectedNode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseDetail}
              className={`absolute inset-0 backdrop-blur-md cursor-pointer ${
                isLightMode ? "bg-stone-900/60" : "bg-black/95 backdrop-blur-3xl"
              }`}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className={`relative w-full max-w-lg border p-6 md:p-8 shadow-2xl z-10 flex flex-col justify-between overflow-hidden rounded-3xl ${
                isLightMode ? "bg-white text-stone-900 border-stone-300 shadow-2xl" : `bg-neutral-950 text-white ${theme.borderColor}`
              }`}
            >
              <button
                onClick={handleCloseDetail}
                className={`absolute top-4 right-4 p-2 rounded-full transition-all duration-200 cursor-pointer ${
                  isLightMode ? "text-stone-500 hover:text-stone-900 hover:bg-stone-100" : "text-gray-400 hover:text-white bg-white/5"
                }`}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-6">
                <div>
                  <span className={`text-[10px] uppercase font-mono tracking-widest font-bold px-2.5 py-1 rounded-full border mb-3 inline-block ${
                    isLightMode ? "bg-stone-100 border-stone-300 text-stone-800" : `bg-white/5 ${theme.borderColor} ${theme.accentText}`
                  }`}>
                    {selectedNode.stageName} Policy Specification
                  </span>
                  <h3 className={`text-2xl font-display font-black tracking-tight leading-tight ${isLightMode ? "text-stone-900" : "text-white"}`}>
                    {selectedNode.node.label}
                  </h3>
                </div>

                <div className={`p-4 rounded-2xl border ${
                  isLightMode ? "bg-stone-50 border-stone-200" : "bg-neutral-900 border-white/5"
                }`}>
                  <span className="text-[10px] font-mono uppercase tracking-widest font-extrabold text-stone-500 block mb-1">
                    Operational Description:
                  </span>
                  <p className={`text-xs leading-relaxed ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-200"}`}>
                    {selectedNode.node.description}
                  </p>
                </div>

                {selectedNode.node.policyLever && (
                  <div className={`p-4 rounded-2xl border ${
                    isLightMode ? "bg-emerald-50/70 border-emerald-300 text-emerald-950" : "bg-emerald-950/20 border-emerald-500/30 text-emerald-300"
                  }`}>
                    <div className="flex items-center gap-1.5 mb-1 text-emerald-700 dark:text-emerald-400">
                      <Scale className="w-4 h-4" />
                      <span className="text-[10px] font-mono font-black uppercase tracking-wider">
                        Statutory Regulatory Lever:
                      </span>
                    </div>
                    <p className="text-xs font-semibold leading-relaxed">
                      {selectedNode.node.policyLever}
                    </p>
                  </div>
                )}

                {selectedNode.node.citation && (
                  <div className={`p-3 rounded-xl border text-[11px] font-sans italic ${
                    isLightMode ? "bg-stone-100/60 border-stone-200 text-stone-600" : "bg-black/40 border-white/5 text-zinc-400"
                  }`}>
                    Research Grounding: "{selectedNode.node.citation}"
                  </div>
                )}

                <button
                  onClick={handleCloseDetail}
                  className={`w-full py-3 text-xs font-display font-black tracking-widest uppercase transition-all duration-200 cursor-pointer rounded-full ${
                    isLightMode ? "bg-stone-900 text-white hover:bg-stone-800" : "bg-white text-black hover:bg-zinc-200"
                  }`}
                >
                  Close Specification
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
