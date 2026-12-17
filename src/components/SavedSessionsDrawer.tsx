import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Database, Trash2, ArrowUpRight, BookOpen, Clock, Sparkles, ExternalLink, Network, Mail } from "lucide-react";
import { useAppTheme } from "../context/ThemeContext";
import { StoredSession, AnalyzeResult } from "../types";

interface SavedSessionsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadSession: (session: StoredSession) => void;
  onOpenNeurons: () => void;
}

export default function SavedSessionsDrawer({
  isOpen,
  onClose,
  onLoadSession,
  onOpenNeurons,
}: SavedSessionsDrawerProps) {
  const { userEmail, setUserEmail, isLightMode, refreshStoredCount } = useAppTheme();
  const [sessions, setSessions] = useState<StoredSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState(userEmail || "");

  const fetchSessions = async (emailToFetch: string) => {
    if (!emailToFetch) {
      setSessions([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/sessions?email=${encodeURIComponent(emailToFetch)}`);
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } catch (e) {
      console.warn("Could not load saved sessions:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && userEmail) {
      fetchSessions(userEmail);
      setEditEmail(userEmail);
    }
  }, [isOpen, userEmail]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to remove this stored session from your archive?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/sessions/${id}?email=${encodeURIComponent(userEmail)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSessions((prev) => prev.filter((s) => s.id !== id));
        await refreshStoredCount();
      }
    } catch (err) {
      console.error("Failed to delete session", err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpdateEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (editEmail.trim() && editEmail.includes("@")) {
      setUserEmail(editEmail.trim().toLowerCase());
      fetchSessions(editEmail.trim().toLowerCase());
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className={`absolute inset-0 backdrop-blur-sm ${
            isLightMode ? "bg-stone-900/30" : "bg-black/80"
          }`}
        />

        {/* Slide-over panel */}
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 28, stiffness: 280 }}
          className={`relative w-full max-w-md h-full flex flex-col z-10 border-l shadow-2xl ${
            isLightMode
              ? "bg-[#FAF8F5] text-stone-900 border-stone-200"
              : "bg-[#0A0A0A] text-white border-white/10"
          }`}
        >
          {/* Header */}
          <div className={`p-6 border-b flex items-center justify-between ${isLightMode ? "border-stone-200" : "border-white/10"}`}>
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${isLightMode ? "bg-[#E05A47]/10 text-[#D9534F]" : "bg-[#FF4D4D]/15 text-[#FF4D4D]"}`}>
                <Database className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-display font-bold tracking-tight">Stored Audit Sessions</h2>
                <span className={`text-[10px] font-mono tracking-widest uppercase ${isLightMode ? "text-stone-500" : "text-zinc-500"}`}>
                  {sessions.length} {sessions.length === 1 ? "Session" : "Sessions"} Archived
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className={`p-1.5 rounded-full transition-colors ${
                isLightMode ? "hover:bg-stone-200 text-stone-500" : "hover:bg-white/10 text-zinc-400"
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Email Filter / Search Box */}
          <div className={`p-4 border-b ${isLightMode ? "bg-stone-100/70 border-stone-200" : "bg-white/5 border-white/5"}`}>
            <form onSubmit={handleUpdateEmail} className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="Enter email to lookup sessions..."
                  className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border outline-none font-mono ${
                    isLightMode
                      ? "bg-white border-stone-300 text-stone-900 focus:border-[#D9534F]"
                      : "bg-black/60 border-white/15 text-white focus:border-[#FF4D4D]"
                  }`}
                />
              </div>
              <button
                type="submit"
                className={`px-3 py-1.5 text-[11px] font-mono uppercase font-bold rounded-lg transition-colors ${
                  isLightMode
                    ? "bg-stone-800 text-white hover:bg-stone-900"
                    : "bg-white text-black hover:bg-stone-200"
                }`}
              >
                Sync
              </button>
            </form>
          </div>

          {/* Sessions List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {loading ? (
              <div className="text-center py-12">
                <span className="font-mono text-xs text-[#D9534F] animate-pulse">Retrieving archived moral maps...</span>
              </div>
            ) : !userEmail ? (
              <div className="text-center py-12 space-y-3">
                <Database className="w-8 h-8 text-stone-400 mx-auto opacity-50" />
                <p className={`text-xs ${isLightMode ? "text-stone-500" : "text-zinc-500"}`}>
                  Enter your email above to access your stored sessions, or store an audit from the report view.
                </p>
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <p className={`text-xs ${isLightMode ? "text-stone-500" : "text-zinc-500"}`}>
                  No stored sessions found for <strong className="font-mono">{userEmail}</strong>.
                </p>
                <p className="text-[11px] text-stone-400">
                  When you run an audit and click "Store Session", it will appear here.
                </p>
              </div>
            ) : (
              sessions.map((sess) => (
                <div
                  key={sess.id}
                  onClick={() => {
                    onLoadSession(sess);
                    onClose();
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer group hover:scale-[1.01] ${
                    isLightMode
                      ? "bg-white border-stone-200 hover:border-[#D9534F]/50 hover:shadow-md"
                      : "bg-white/5 border-white/10 hover:border-[#FF4D4D]/50 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[9.5px] font-mono uppercase tracking-wider text-[#D9534F] font-bold">
                      {sess.domain}
                    </span>
                    <button
                      onClick={(e) => handleDelete(sess.id, e)}
                      disabled={deletingId === sess.id}
                      title="Delete session"
                      className={`opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity ${
                        isLightMode ? "hover:bg-rose-100 text-stone-400 hover:text-rose-600" : "hover:bg-white/10 text-zinc-500 hover:text-rose-400"
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h4 className="text-sm font-display font-bold leading-snug mb-2 group-hover:text-[#D9534F] transition-colors">
                    "{sess.idea}"
                  </h4>

                  <p className={`text-xs line-clamp-2 mb-3 leading-relaxed ${isLightMode ? "text-stone-600" : "text-zinc-300"}`}>
                    {sess.summary}
                  </p>

                  <div className="flex items-center justify-between text-[10px] font-mono text-stone-500 pt-2 border-t border-stone-200/60 dark:border-white/5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(sess.createdAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1 font-bold text-[#D9534F]">
                      Open Report <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer with Litmap Shortcut */}
          <div className={`p-4 border-t ${isLightMode ? "bg-stone-100/50 border-stone-200" : "bg-white/5 border-white/10"}`}>
            <button
              onClick={() => {
                onClose();
                onOpenNeurons();
              }}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-display font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                isLightMode
                  ? "bg-white border border-stone-300 hover:bg-stone-100 text-stone-800"
                  : "bg-white/10 border border-white/15 hover:bg-white/20 text-white"
              }`}
            >
              <Network className="w-4 h-4 text-[#D9534F]" />
              <span>Explore Neurons Map (Litmap Parallel)</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
