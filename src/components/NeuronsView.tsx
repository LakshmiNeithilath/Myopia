import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  RotateCcw,
  BookOpen,
  Filter,
  Eye,
  Layers,
  Activity,
  UserCheck,
  ExternalLink,
  ChevronRight,
  X,
  Zap,
  Trash2,
  ShieldCheck,
  BarChart2,
  Table as TableIcon,
  Sparkles,
  ArrowRight,
  Mail,
  Calendar,
  AlertCircle,
  Binary
} from "lucide-react";
import { useAppTheme } from "../context/ThemeContext";
import { NeuronNode, AnalyzeResult, POVData } from "../types";

interface NeuronsViewProps {
  currentIdea?: string;
  onSelectAudit: (idea: string, results: AnalyzeResult) => void;
  onBackToStudio: () => void;
  onOpenStoreModal?: () => void;
}

// Fallback lexical similarity calculator (used if offline/network fails)
function computeSimilarity(textA: string, textB: string, domainA = "", domainB = ""): number {
  if (!textA || !textB) return 0;
  const cleanA = textA.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w.length > 2);
  const cleanB = textB.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w.length > 2);

  const setA = new Set(cleanA);
  const setB = new Set(cleanB);
  let intersection = 0;
  setA.forEach((w) => {
    if (setB.has(w)) intersection++;
  });

  const union = new Set([...cleanA, ...cleanB]).size;
  let score = union > 0 ? (intersection / union) * 100 : 0;

  if (domainA && domainB && domainA.toLowerCase() === domainB.toLowerCase()) {
    score = Math.min(98, score + 35);
  }

  return Math.max(10, Math.min(99, Math.round(score + 15)));
}

export default function NeuronsView({
  currentIdea = "",
  onSelectAudit,
  onBackToStudio,
  onOpenStoreModal,
}: NeuronsViewProps) {
  const { isLightMode, userEmail, refreshStoredCount } = useAppTheme();
  const [neurons, setNeurons] = useState<NeuronNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSemanticEngine, setIsSemanticEngine] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [targetSearch, setTargetSearch] = useState(currentIdea || "");
  const [selectedDomain, setSelectedDomain] = useState<string>("All");
  const [chartModalNeuron, setChartModalNeuron] = useState<NeuronNode | null>(null);
  const [activePovIndex, setActivePovIndex] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [erasingAll, setErasingAll] = useState(false);

  // Fetch real stored sessions with Option A (strict active search exclusion) & pure ML embeddings
  const loadNeurons = async (
    target = targetSearch,
    dom = selectedDomain,
    signal?: AbortSignal,
    retryCount = 0
  ) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (target && target.trim()) params.set("targetSearch", target.trim());
    // Option A: Strictly pass active search to exclude from backend
    if (currentIdea && currentIdea.trim()) params.set("excludeIdea", currentIdea.trim());
    if (dom && dom !== "All") params.set("domain", dom);

    try {
      const res = await fetch(`/api/neurons?${params.toString()}`, { signal });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data && Array.isArray(data.neurons)) {
        setNeurons(data.neurons);
        if (typeof data.isSemanticEngine === "boolean") {
          setIsSemanticEngine(data.isSemanticEngine);
        }
      } else {
        setNeurons([]);
      }
    } catch (err: any) {
      if (err?.name === "AbortError") {
        return; // Component unmounted or query updated, ignore clean abort
      }
      if (retryCount < 2) {
        // Automatic retry with exponential backoff if dev server or network was momentarily busy
        setTimeout(() => {
          loadNeurons(target, dom, signal, retryCount + 1);
        }, 600 * (retryCount + 1));
        return;
      }
      console.warn("Could not load neurons from server:", err?.message || err);
      setNeurons([]);
    } finally {
      setLoading(false);
    }
  };

  // Debounced load on target search or domain change with AbortController
  useEffect(() => {
    const abortController = new AbortController();
    const timer = setTimeout(() => {
      loadNeurons(targetSearch, selectedDomain, abortController.signal);
    }, 350);
    return () => {
      clearTimeout(timer);
      abortController.abort();
    };
  }, [targetSearch, selectedDomain, currentIdea]);

  useEffect(() => {
    if (currentIdea && !targetSearch) {
      setTargetSearch(currentIdea);
    }
  }, [currentIdea]);

  // Extract distinct domains
  const distinctDomains = useMemo(() => {
    const set = new Set<string>();
    neurons.forEach((n) => {
      if (n.domain) set.add(n.domain);
    });
    return ["All", ...Array.from(set)];
  }, [neurons]);

  // Client-side filtering with redundant strict active search exclusion (Option A)
  const filteredNeurons = useMemo(() => {
    let list = neurons;

    // OPTION A (Strict Active Search exclusion):
    // Your active search is NEVER top listed or listed anywhere in litmap!
    if (currentIdea && currentIdea.trim()) {
      const normCurrent = currentIdea.trim().toLowerCase();
      list = list.filter((n) => n.idea.trim().toLowerCase() !== normCurrent);
    }

    if (selectedDomain !== "All") {
      list = list.filter((n) => n.domain === selectedDomain);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (n) =>
          n.idea.toLowerCase().includes(q) ||
          n.email.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q)) ||
          n.summary.toLowerCase().includes(q)
      );
    }

    // Rank by similarity if a target search is present
    if (targetSearch.trim()) {
      list = [...list].sort((a, b) => (b.similarity || 0) - (a.similarity || 0));
    }

    return list;
  }, [neurons, selectedDomain, searchQuery, targetSearch, currentIdea]);

  // Delete a specific row (GDPR Article 17)
  const handleDeleteRow = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("GDPR Erasure: Are you sure you want to permanently delete this audit record from the community table?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/sessions/${id}?email=${encodeURIComponent(userEmail)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setNeurons((prev) => prev.filter((n) => n.id !== id));
        if (chartModalNeuron?.id === id) setChartModalNeuron(null);
        await refreshStoredCount();
      }
    } catch (err) {
      console.warn("Failed to delete record:", err);
    } finally {
      setDeletingId(null);
    }
  };

  // Erase all records for current user email (GDPR Complete Erasure)
  const handleEraseAllMyData = async () => {
    if (!userEmail) return;
    if (!confirm(`GDPR Complete Right to Erasure: Are you sure you want to permanently purge all searches and records associated with ${userEmail}?`)) return;
    setErasingAll(true);
    try {
      const res = await fetch("/api/sessions/gdpr-erase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: userEmail }),
      });
      if (res.ok) {
        setNeurons((prev) => prev.filter((n) => n.email.toLowerCase() !== userEmail.toLowerCase()));
        await refreshStoredCount();
        alert("All your data has been completely erased in compliance with GDPR Article 17.");
      }
    } catch (e) {
      console.warn("GDPR erasure notice:", e);
    } finally {
      setErasingAll(false);
    }
  };

  // Active POV for the chart modal
  const activePovData: POVData | undefined =
    chartModalNeuron?.results?.data?.povs?.[activePovIndex] ||
    chartModalNeuron?.results?.data?.povs?.[0];

  return (
    <div
      className={`min-h-screen pt-20 p-4 md:p-8 flex flex-col font-sans transition-colors duration-500 ${
        isLightMode ? "bg-[#FAF7F2] text-stone-900" : "bg-[#060606] text-white"
      }`}
    >
      {/* Page Header */}
      <div className="max-w-7xl mx-auto w-full mb-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-stone-200 dark:border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold uppercase ${
                isLightMode ? "bg-stone-200 text-stone-800" : "bg-white/10 text-white"
              }`}>
                Community Litmap Directory
              </span>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> GDPR Compliant
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-black tracking-tight text-stone-900 dark:text-white uppercase">
              Neurons: Parallel Moral Searches
            </h1>
            <p className={`text-xs md:text-sm font-sans mt-1 ${isLightMode ? "text-stone-600 font-medium" : "text-zinc-400"}`}>
              Explore searches conducted by other people, see who conducted them by their Email ID, and inspect their full audit charts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {userEmail && (
              <button
                onClick={handleEraseAllMyData}
                disabled={erasingAll}
                className={`text-xs font-mono px-3.5 py-2 rounded-full border transition-colors flex items-center gap-1.5 cursor-pointer ${
                  isLightMode
                    ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                    : "border-rose-900/50 bg-rose-950/20 text-rose-400 hover:bg-rose-900/40"
                }`}
                title="GDPR Article 17: Delete all my stored data"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{erasingAll ? "Erasing..." : "Erase My Data (GDPR)"}</span>
              </button>
            )}

            <button
              onClick={onBackToStudio}
              className={`px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-full border transition-all flex items-center gap-1.5 cursor-pointer font-bold ${
                isLightMode
                  ? "bg-white border-stone-300 text-stone-900 hover:bg-stone-100 shadow-sm"
                  : "bg-white/5 border-white/20 text-white hover:bg-white/10"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Audit Studio</span>
            </button>
          </div>
        </div>

        {/* GDPR Legal Transparency Banner */}
        <div
          className={`p-3 rounded-xl border mt-4 text-xs flex items-center justify-between gap-3 ${
            isLightMode
              ? "bg-stone-100/90 border-stone-300 text-stone-800"
              : "bg-white/5 border-white/10 text-zinc-300"
          }`}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#D9534F] shrink-0" />
            <span className="leading-snug">
              <strong>GDPR Transparency:</strong> All entries listed below are displayed based on unambiguous user consent. Under GDPR Article 17 ("Right to Erasure"), users can permanently delete their record at any time.
            </span>
          </div>
          {onOpenStoreModal && (
            <button
              onClick={onOpenStoreModal}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-display font-bold uppercase tracking-wider shrink-0 transition-all ${
                isLightMode ? "bg-[#D9534F] text-white hover:bg-[#C94743]" : "bg-[#FF4D4D] text-white hover:bg-[#E03A3A]"
              }`}
            >
              Store An Audit
            </button>
          )}
        </div>

        {/* Interactive Controls Bar: Target Search & Keyword Filter */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mt-4">
          {/* Target Query Input for Similarity Sorting */}
          <div className="md:col-span-8 flex items-center gap-2">
            <div
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border ${
                isLightMode ? "bg-white border-stone-300 shadow-sm" : "bg-black/60 border-white/15"
              }`}
            >
              <Zap className="w-4 h-4 text-[#D9534F] shrink-0" />
              <span className="text-xs font-mono uppercase font-bold text-stone-500 shrink-0">
                Your Search:
              </span>
              <input
                type="text"
                value={targetSearch}
                onChange={(e) => setTargetSearch(e.target.value)}
                placeholder="Enter any search or dilemma to find people with similar questions..."
                className={`w-full bg-transparent text-xs font-semibold outline-none ${
                  isLightMode ? "text-stone-900 placeholder-stone-400" : "text-white placeholder-zinc-500"
                }`}
              />
              {targetSearch && (
                <button
                  onClick={() => setTargetSearch("")}
                  className="text-stone-400 hover:text-stone-700 text-xs"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Input */}
          <div className="md:col-span-4">
            <div
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border ${
                isLightMode ? "bg-white border-stone-300 shadow-sm" : "bg-black/60 border-white/15"
              }`}
            >
              <Search className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by keyword or email..."
                className={`w-full bg-transparent text-xs font-medium outline-none ${
                  isLightMode ? "text-stone-900 placeholder-stone-400" : "text-white placeholder-zinc-500"
                }`}
              />
            </div>
          </div>
        </div>


        {/* Domain Filter Chips */}
        {distinctDomains.length > 2 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mt-3">
            <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-bold shrink-0">
              Domains:
            </span>
            {distinctDomains.map((d) => (
              <button
                key={d}
                onClick={() => setSelectedDomain(d)}
                className={`px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                  selectedDomain === d
                    ? isLightMode
                      ? "bg-stone-900 text-white font-bold"
                      : "bg-white text-black font-bold"
                    : isLightMode
                    ? "bg-white border border-stone-300 text-stone-700 hover:bg-stone-100"
                    : "bg-white/5 border border-white/10 text-zinc-300 hover:bg-white/10"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Table / Directory */}
      <div className="max-w-7xl mx-auto w-full flex-1 pb-16">
        {loading ? (
          <div className="text-center py-24 space-y-3">
            <div className="w-8 h-8 border-2 border-[#D9534F] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-mono uppercase tracking-widest text-[#D9534F]">
              Querying Semantic Embeddings...
            </p>
          </div>
        ) : filteredNeurons.length === 0 ? (
          /* Prominent "None" Empty State as explicitly requested */
          <div
            className={`text-center py-24 px-6 rounded-2xl border flex flex-col items-center justify-center space-y-4 max-w-2xl mx-auto mt-6 ${
              isLightMode ? "bg-white border-stone-300 shadow-sm" : "bg-white/5 border-white/10"
            }`}
          >
            <div className="w-16 h-16 rounded-full bg-stone-100 dark:bg-white/10 flex items-center justify-center text-stone-400">
              <TableIcon className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-3xl font-display font-black tracking-tight text-stone-900 dark:text-white uppercase">
                None
              </h2>
              <p className={`text-sm max-w-md mx-auto leading-relaxed ${isLightMode ? "text-stone-700 font-medium" : "text-zinc-300"}`}>
                There are currently no peer community searches stored by other people.
              </p>
            </div>


            <div className="pt-2">
              <button
                onClick={onBackToStudio}
                className={`px-6 py-2.5 rounded-full text-xs font-display font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md ${
                  isLightMode
                    ? "bg-[#D9534F] hover:bg-[#C94743] text-white"
                    : "bg-[#FF4D4D] hover:bg-[#E03A3A] text-white"
                }`}
              >
                <span>Run An Audit in Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* High-Legibility Community Parallel Table */
          <div
            className={`rounded-2xl border overflow-hidden shadow-lg ${
              isLightMode
                ? "bg-white border-stone-300 text-stone-900"
                : "bg-[#0E0E0E] border-white/10 text-white"
            }`}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr
                    className={`border-b font-mono uppercase tracking-wider text-[11px] font-bold ${
                      isLightMode
                        ? "bg-stone-100/90 border-stone-300 text-stone-800"
                        : "bg-white/5 border-white/10 text-zinc-300"
                    }`}
                  >
                    <th className="py-3.5 px-4 font-bold">Explorer Email ID</th>
                    <th className="py-3.5 px-4 font-bold">Proposed Idea / Search</th>
                    {targetSearch && (
                      <th className="py-3.5 px-4 font-bold text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-[#D9534F]" />
                          <span>Pure ML Match</span>
                        </div>
                      </th>
                    )}
                    <th className="py-3.5 px-4 font-bold hidden md:table-cell">Key Moral Consequence</th>
                    <th className="py-3.5 px-4 font-bold text-center">Peer Papers</th>
                    <th className="py-3.5 px-4 font-bold hidden lg:table-cell">Archived</th>
                    <th className="py-3.5 px-4 font-bold text-right">Audit Charts</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-200 dark:divide-white/5">
                  {filteredNeurons.map((n) => {
                    const isSelf = userEmail && n.email.toLowerCase() === userEmail.toLowerCase();
                    const isHighMatch = (n.similarity || 0) >= 70;

                    return (
                      <tr
                        key={n.id}
                        className={`transition-colors ${
                          isLightMode
                            ? "hover:bg-stone-50 even:bg-stone-50/50 text-stone-900"
                            : "hover:bg-white/5 even:bg-white/[0.02] text-zinc-200"
                        }`}
                      >
                        {/* Email ID */}
                        <td className="py-4 px-4 align-top">
                          <div className="flex items-center gap-1.5 font-mono font-bold text-xs text-stone-900 dark:text-white">
                            <Mail className="w-3.5 h-3.5 text-[#D9534F] shrink-0" />
                            <span className="truncate max-w-[190px]">{n.email}</span>
                          </div>
                          {isSelf && (
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[9.5px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-600 font-bold">
                                You
                              </span>
                              <button
                                onClick={(e) => handleDeleteRow(n.id, e)}
                                disabled={deletingId === n.id}
                                className="text-[10px] text-rose-500 hover:text-rose-700 underline flex items-center gap-0.5 cursor-pointer font-mono"
                                title="GDPR: Erase this audit"
                              >
                                <Trash2 className="w-2.5 h-2.5" /> Erase
                              </button>
                            </div>
                          )}
                        </td>

                        {/* Search Query */}
                        <td className="py-4 px-4 align-top max-w-xs">
                          <h3 className="font-display font-bold text-sm text-stone-900 dark:text-white leading-snug">
                            "{n.idea}"
                          </h3>
                          <span className={`inline-block mt-1 text-[10px] font-mono px-2 py-0.5 rounded-full ${
                            isLightMode ? "bg-stone-100 text-stone-700" : "bg-white/10 text-zinc-300"
                          }`}>
                            {n.domain}
                          </span>
                        </td>

                        {/* Similarity to Current Search (Semantic Concept Embeddings) */}
                        {targetSearch && (
                          <td className="py-4 px-4 align-top text-center">
                            <div className="flex flex-col items-center gap-0.5">
                              <span
                                className={`inline-block px-2.5 py-1 rounded-full text-xs font-mono font-black ${
                                  isHighMatch
                                    ? "bg-emerald-500/15 text-emerald-600 border border-emerald-500/30"
                                    : (n.similarity || 0) >= 40
                                    ? "bg-amber-500/15 text-amber-600 border border-amber-500/30"
                                    : "bg-stone-200 dark:bg-white/10 text-stone-700 dark:text-zinc-400"
                                }`}
                              >
                                {n.similarity}% Match
                              </span>
                              <span className="text-[8.5px] font-mono text-stone-500 dark:text-zinc-400">
                                {n.isSemanticMatch ? "Pure ML Vector" : "Taxonomy"}
                              </span>
                            </div>
                          </td>
                        )}

                        {/* Summary / Consequence */}
                        <td className={`py-4 px-4 align-top hidden md:table-cell max-w-sm ${isLightMode ? "text-stone-700 font-medium" : "text-zinc-300"}`}>
                          <p className="line-clamp-2 leading-relaxed">
                            {n.summary}
                          </p>
                        </td>

                        {/* Peer Papers Count */}
                        <td className="py-4 px-4 align-top text-center font-mono">
                          <span className="font-bold text-[#D9534F] text-xs">
                            {n.paperCount}
                          </span>
                          <span className="block text-[9.5px] text-stone-500 uppercase">articles</span>
                        </td>

                        {/* Archived Date */}
                        <td className="py-4 px-4 align-top text-stone-500 font-mono text-[11px] hidden lg:table-cell">
                          {new Date(n.createdAt).toLocaleDateString()}
                        </td>

                        {/* Audit Charts Button */}
                        <td className="py-4 px-4 align-top text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setChartModalNeuron(n);
                                setActivePovIndex(0);
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-display font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                                isLightMode
                                  ? "bg-[#D9534F] hover:bg-[#C94743] text-white"
                                  : "bg-[#FF4D4D] hover:bg-[#E03A3A] text-white"
                              }`}
                              title="View visual Iceberg, Butterfly, and House charts"
                            >
                              <BarChart2 className="w-3.5 h-3.5" />
                              <span>Audit Charts</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Audit Charts Modal: View Iceberg, Butterfly, House of Needs directly */}
      <AnimatePresence>
        {chartModalNeuron && activePovData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setChartModalNeuron(null)}
              className={`absolute inset-0 backdrop-blur-md ${
                isLightMode ? "bg-stone-900/50" : "bg-black/85"
              }`}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ duration: 0.25 }}
              className={`relative w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl z-10 border flex flex-col overflow-hidden ${
                isLightMode
                  ? "bg-white text-stone-900 border-stone-300 shadow-stone-900/20"
                  : "bg-[#0C0C0C] text-white border-white/15 shadow-black/80"
              }`}
            >
              {/* Modal Header */}
              <div
                className={`p-6 border-b flex items-start justify-between gap-4 ${
                  isLightMode ? "bg-stone-50 border-stone-200" : "bg-black/60 border-white/10"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#D9534F]/10 text-[#D9534F] font-bold uppercase">
                      AUDIT CHARTS INSPECTION
                    </span>
                    <span className="text-xs font-mono text-stone-500">
                      Explorer: <strong className="text-stone-900 dark:text-white">{chartModalNeuron.email}</strong>
                    </span>
                  </div>
                  <h2 className="text-xl font-display font-black text-stone-900 dark:text-white leading-tight">
                    "{chartModalNeuron.idea}"
                  </h2>
                </div>

                <button
                  onClick={() => setChartModalNeuron(null)}
                  className={`p-2 rounded-full transition-colors ${
                    isLightMode ? "hover:bg-stone-200 text-stone-600" : "hover:bg-white/10 text-zinc-400"
                  }`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* POV Selector Tabs */}
              {chartModalNeuron.results?.data?.povs && (
                <div
                  className={`px-6 py-2.5 border-b flex items-center gap-2 overflow-x-auto ${
                    isLightMode ? "bg-stone-100/60 border-stone-200" : "bg-white/5 border-white/5"
                  }`}
                >
                  <span className="text-[10px] font-mono uppercase text-stone-500 font-bold shrink-0">
                    Lenses:
                  </span>
                  {chartModalNeuron.results.data.povs.map((pov, idx) => (
                    <button
                      key={pov.id}
                      onClick={() => setActivePovIndex(idx)}
                      className={`px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                        activePovIndex === idx
                          ? isLightMode
                            ? "bg-stone-900 text-white font-bold"
                            : "bg-white text-black font-bold"
                          : isLightMode
                          ? "bg-white border border-stone-300 text-stone-700 hover:bg-stone-200"
                          : "bg-white/5 text-zinc-300 hover:bg-white/10"
                      }`}
                    >
                      {pov.name}
                    </button>
                  ))}
                </div>
              )}

              {/* Modal Body: The 3 Core Charts (Iceberg, Butterfly, House) */}
              <div className="p-6 overflow-y-auto space-y-8 flex-1">
                {/* 1. Iceberg Chart Quadrants */}
                {activePovData.iceberg && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b pb-1.5 border-stone-200 dark:border-white/10">
                      <h3 className="font-display text-sm font-bold uppercase tracking-wider flex items-center gap-2 text-stone-900 dark:text-white">
                        <Layers className="w-4 h-4 text-[#D9534F]" /> I. Iceberg Analysis Chart
                      </h3>
                      <span className="text-[11px] font-mono italic text-stone-500">
                        "{activePovData.stance}"
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Quadrant 1: Planned Success */}
                      <div className={`p-3.5 rounded-xl border ${
                        isLightMode ? "bg-emerald-50/60 border-emerald-200" : "bg-emerald-950/20 border-emerald-500/30"
                      }`}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-mono text-[9.5px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                            PLANNED SUCCESS
                          </span>
                          <span className="text-[8.5px] font-mono font-black bg-emerald-500/10 text-emerald-700 px-1.5 py-0.5 rounded">
                            {activePovData.iceberg.quadrants.plannedSuccess.label2Word}
                          </span>
                        </div>
                        <p className={`text-xs leading-relaxed ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-200"}`}>
                          {activePovData.iceberg.quadrants.plannedSuccess.text}
                        </p>
                      </div>

                      {/* Quadrant 2: Known Tradeoffs */}
                      <div className={`p-3.5 rounded-xl border ${
                        isLightMode ? "bg-amber-50/60 border-amber-200" : "bg-amber-950/20 border-amber-500/30"
                      }`}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-mono text-[9.5px] font-bold uppercase text-amber-700 dark:text-amber-400">
                            KNOWN TRADEOFFS
                          </span>
                          <span className="text-[8.5px] font-mono font-black bg-amber-500/10 text-amber-700 px-1.5 py-0.5 rounded">
                            {activePovData.iceberg.quadrants.knownTradeoffs.label2Word}
                          </span>
                        </div>
                        <p className={`text-xs leading-relaxed ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-200"}`}>
                          {activePovData.iceberg.quadrants.knownTradeoffs.text}
                        </p>
                      </div>

                      {/* Quadrant 3: Serendipitous Spillovers */}
                      <div className={`p-3.5 rounded-xl border ${
                        isLightMode ? "bg-sky-50/60 border-sky-200" : "bg-sky-950/20 border-sky-500/30"
                      }`}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-mono text-[9.5px] font-bold uppercase text-sky-700 dark:text-sky-400">
                            SERENDIPITOUS SPILLOVERS
                          </span>
                          <span className="text-[8.5px] font-mono font-black bg-sky-500/10 text-sky-700 px-1.5 py-0.5 rounded">
                            {activePovData.iceberg.quadrants.serendipitousSpillovers.label2Word}
                          </span>
                        </div>
                        <p className={`text-xs leading-relaxed ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-200"}`}>
                          {activePovData.iceberg.quadrants.serendipitousSpillovers.text}
                        </p>
                      </div>

                      {/* Quadrant 4: Perverse Risks */}
                      <div className={`p-3.5 rounded-xl border ${
                        isLightMode ? "bg-rose-50/60 border-rose-200" : "bg-rose-950/20 border-rose-500/30"
                      }`}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-mono text-[9.5px] font-bold uppercase text-rose-700 dark:text-rose-400">
                            PERVERSE RISKS
                          </span>
                          <span className="text-[8.5px] font-mono font-black bg-rose-500/10 text-rose-700 px-1.5 py-0.5 rounded">
                            {activePovData.iceberg.quadrants.perverseRisks.label2Word}
                          </span>
                        </div>
                        <p className={`text-xs leading-relaxed ${isLightMode ? "text-stone-800 font-medium" : "text-zinc-200"}`}>
                          {activePovData.iceberg.quadrants.perverseRisks.text}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Butterfly Causal Cascade Chart */}
                {activePovData.butterfly && (
                  <div className="space-y-3">
                    <h3 className="font-display text-sm font-bold uppercase tracking-wider flex items-center gap-2 text-stone-900 dark:text-white border-b pb-1.5 border-stone-200 dark:border-white/10">
                      <Activity className="w-4 h-4 text-[#D9534F]" /> II. Butterfly Causal Cascade
                    </h3>

                    <div className="space-y-2">
                      {activePovData.butterfly.nodes.map((node, i) => (
                        <div
                          key={node.id}
                          className={`p-3 rounded-xl border flex items-start gap-3 ${
                            isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/10"
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-[#D9534F] text-white flex items-center justify-center font-mono text-[9px] font-bold shrink-0 mt-0.5">
                            0{i + 1}
                          </span>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-display font-bold uppercase text-stone-900 dark:text-white">
                                {node.label}
                              </h4>
                              {node.label2Word && (
                                <span className="text-[8.5px] font-mono font-black text-[#D9534F] bg-[#D9534F]/10 px-1.5 py-0.5 rounded uppercase">
                                  {node.label2Word}
                                </span>
                              )}
                            </div>
                            <p className={`text-xs leading-relaxed mt-0.5 ${isLightMode ? "text-stone-700 font-medium" : "text-zinc-300"}`}>
                              {node.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. House of Needs Tiers Chart */}
                {activePovData.house && (
                  <div className="space-y-3">
                    <h3 className="font-display text-sm font-bold uppercase tracking-wider flex items-center gap-2 text-stone-900 dark:text-white border-b pb-1.5 border-stone-200 dark:border-white/10">
                      <UserCheck className="w-4 h-4 text-[#D9534F]" /> III. House of Needs Impact
                    </h3>

                    <div className="space-y-2">
                      {activePovData.house.tiers.map((t) => (
                        <div
                          key={t.tier}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-4 ${
                            isLightMode ? "bg-stone-50 border-stone-200" : "bg-white/5 border-white/10"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className={`text-[9.5px] font-mono px-2 py-0.5 rounded font-bold ${
                              isLightMode ? "bg-stone-200 text-stone-800" : "bg-white/10 text-white"
                            }`}>
                              L0{t.level}
                            </span>
                            <span className="font-display text-xs font-bold uppercase text-stone-900 dark:text-white">
                              {t.tier}
                            </span>
                            <span className={`text-xs ${isLightMode ? "text-stone-700 font-medium" : "text-zinc-300"}`}>
                              — {t.impact}
                            </span>
                          </div>
                          {t.label2Word && (
                            <span className="text-[8.5px] font-mono font-black text-[#D9534F] bg-[#D9534F]/10 px-1.5 py-0.5 rounded uppercase shrink-0">
                              {t.label2Word}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div
                className={`p-4 border-t flex items-center justify-between ${
                  isLightMode ? "bg-stone-50 border-stone-200" : "bg-black/60 border-white/10"
                }`}
              >
                <span className="text-xs font-mono text-stone-500">
                  {chartModalNeuron.paperCount} Peer-Reviewed Articles Cited
                </span>

                <button
                  onClick={() => {
                    onSelectAudit(chartModalNeuron.idea, chartModalNeuron.results);
                    setChartModalNeuron(null);
                  }}
                  className={`px-5 py-2 text-xs font-display font-black uppercase tracking-wider rounded-full transition-all flex items-center gap-2 cursor-pointer shadow-md ${
                    isLightMode
                      ? "bg-[#D9534F] hover:bg-[#C94743] text-white"
                      : "bg-[#FF4D4D] hover:bg-[#E03A3A] text-white"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Open Full Scrollytelling Folio</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
