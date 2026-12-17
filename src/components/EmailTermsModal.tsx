import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, ShieldCheck, Database, Network, CheckCircle2, Lock, ArrowRight, Sparkles } from "lucide-react";
import { useAppTheme } from "../context/ThemeContext";
import { AnalyzeResult, StoredSession } from "../types";

interface EmailTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  idea: string;
  results: AnalyzeResult;
  onStoredSuccess?: (session: StoredSession) => void;
}

export default function EmailTermsModal({
  isOpen,
  onClose,
  idea,
  results,
  onStoredSuccess,
}: EmailTermsModalProps) {
  const { userEmail, setUserEmail, termsAccepted, setTermsAccepted, isLightMode, refreshStoredCount } = useAppTheme();
  const [emailInput, setEmailInput] = useState(userEmail || "");
  const [agreed, setAgreed] = useState(false); // GDPR requirement: freely given, unambiguous affirmative action (not pre-checked)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<StoredSession | null>(null);

  if (!isOpen) return null;

  const handleStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = emailInput.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!agreed) {
      setErrorMsg("GDPR Consent Required: You must explicitly agree to the terms below to store your session.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/sessions/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          idea,
          results,
          termsAccepted: true,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Failed to store session.");
      }

      const resData = await response.json();
      setUserEmail(cleanEmail);
      setTermsAccepted(true);
      await refreshStoredCount();
      setSuccessData(resData.session);
      onStoredSuccess?.(resData.session);
    } catch (err: any) {
      console.error("Error storing session:", err);
      setErrorMsg(err.message || "An unexpected error occurred while storing.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className={`absolute inset-0 backdrop-blur-md ${
            isLightMode ? "bg-stone-900/50" : "bg-black/85"
          }`}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25 }}
          className={`relative w-full max-w-lg rounded-2xl p-6 md:p-8 shadow-2xl z-10 border overflow-hidden ${
            isLightMode
              ? "bg-[#FFFFFF] text-stone-900 border-stone-300 shadow-stone-900/15"
              : "bg-[#0A0A0A] text-white border-white/15 shadow-black/80"
          }`}
        >
          {/* Top Close Button */}
          <button
            onClick={onClose}
            className={`absolute top-5 right-5 p-1.5 rounded-full transition-colors ${
              isLightMode
                ? "text-stone-500 hover:text-stone-900 hover:bg-stone-100"
                : "text-zinc-500 hover:text-white hover:bg-white/10"
            }`}
          >
            <X className="w-4 h-4" />
          </button>

          {!successData ? (
            <div>
              {/* Header */}
              <div className="flex items-center gap-2 mb-3">
                <div
                  className={`p-2 rounded-xl ${
                    isLightMode ? "bg-[#D9534F]/10 text-[#D9534F]" : "bg-[#FF4D4D]/15 text-[#FF4D4D]"
                  }`}
                >
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-display font-black tracking-tight text-stone-900 dark:text-white">
                    Store Your Audit Session
                  </h3>
                  <p className={`text-xs font-mono tracking-wider font-bold ${isLightMode ? "text-[#D9534F]" : "text-[#FF4D4D]"}`}>
                    GDPR PRIVACY NOTICE & NEURONS DIRECTORY
                  </p>
                </div>
              </div>

              <p className={`text-xs leading-relaxed mb-4 font-medium ${isLightMode ? "text-stone-700" : "text-zinc-300"}`}>
                Saving is completely voluntary. If you choose to store your moral imagination audit for <span className="font-bold italic">"{idea.length > 50 ? idea.substring(0, 50) + "..." : idea}"</span>, your session is saved <span className="font-bold underline text-[#D9534F]">only when you click Store Session</span> below.
              </p>

              {/* Terms Box (GDPR Compliant) */}
              <div
                className={`p-4 rounded-xl border mb-5 space-y-3 ${
                  isLightMode
                    ? "bg-stone-50 border-stone-300 text-stone-800"
                    : "bg-white/5 border-white/10 text-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider font-black text-[#D9534F]">
                  <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> Terms of Consent & Transparency</span>
                  <span className="text-[10px] bg-[#D9534F]/10 px-2 py-0.5 rounded">GDPR Art. 6 & 7</span>
                </div>

                <div className="space-y-2.5 text-xs leading-relaxed">
                  <div className="flex items-start gap-2">
                    <span className="font-bold font-mono text-[#D9534F] text-xs shrink-0">1.</span>
                    <p>
                      <strong>Session Archival:</strong> Your audit results, charts, and queries will be securely indexed under your email address so you can reload, review, and export them in future sessions.
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold font-mono text-[#D9534F] text-xs shrink-0">2.</span>
                    <p>
                      <strong>Neurons Community Directory (Litmap parallel):</strong> Your search proposal and your <strong>Email ID</strong> will be visible in the Neurons table so you and other researchers exploring similar topics can find each other, compare unintended consequence charts, and collaborate.
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold font-mono text-[#D9534F] text-xs shrink-0">3.</span>
                    <p>
                      <strong>Right to Erasure (Article 17):</strong> You retain full data ownership under GDPR. You can withdraw consent and delete your stored session and email ID from the directory at any time.
                    </p>
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleStore} className="space-y-4">
                <div>
                  <label
                    htmlFor="user-email"
                    className={`block text-xs font-mono uppercase tracking-wider font-bold mb-1.5 ${
                      isLightMode ? "text-stone-900" : "text-zinc-200"
                    }`}
                  >
                    Your Email ID (Visible to other searchers)
                  </label>
                  <input
                    id="user-email"
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="e.g. name@organization.com"
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm outline-none border transition-colors ${
                      isLightMode
                        ? "bg-white border-stone-300 text-stone-900 focus:border-[#D9534F] focus:ring-1 focus:ring-[#D9534F]"
                        : "bg-black/60 border-white/20 text-white focus:border-[#FF4D4D] focus:ring-1 focus:ring-[#FF4D4D]/40"
                    }`}
                  />
                </div>

                {/* Explicit Affirmative Action Checkbox (GDPR requirement) */}
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-stone-300 text-[#D9534F] focus:ring-[#D9534F]"
                  />
                  <span className={`text-xs leading-snug font-medium ${isLightMode ? "text-stone-800" : "text-zinc-300"}`}>
                    I agree to store this session under my email ID and publish it in the Neurons community table under the GDPR terms above.
                  </span>
                </label>

                {errorMsg && (
                  <p className="text-xs text-rose-600 font-mono tracking-wide font-bold">{errorMsg}</p>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className={`px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-full transition-colors ${
                      isLightMode ? "text-stone-600 hover:text-stone-950" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !agreed || !emailInput}
                    className={`px-6 py-2.5 text-xs font-display font-bold uppercase tracking-widest rounded-full transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-md ${
                      !agreed || !emailInput || isSubmitting
                        ? "opacity-50 cursor-not-allowed bg-stone-300 text-stone-600 dark:bg-stone-700 dark:text-stone-400"
                        : isLightMode
                        ? "bg-[#D9534F] hover:bg-[#C94743] text-white hover:scale-[1.02]"
                        : "bg-[#FF4D4D] hover:bg-[#E03A3A] text-white hover:scale-[1.02]"
                    }`}
                  >
                    {isSubmitting ? (
                      <span className="animate-pulse">Storing Session...</span>
                    ) : (
                      <>
                        <Database className="w-3.5 h-3.5" />
                        <span>Store Session</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Success confirmation screen */
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-display font-black text-stone-900 dark:text-white">Session Stored Successfully!</h3>
              <p className={`text-xs max-w-sm mx-auto leading-relaxed ${isLightMode ? "text-stone-700 font-medium" : "text-zinc-300"}`}>
                Your audit for <strong>"{idea}"</strong> is archived under <strong>{successData.email}</strong> and now listed in the <strong>Neurons</strong> directory.
              </p>

              <div
                className={`p-3 rounded-xl border text-left text-xs space-y-1 ${
                  isLightMode ? "bg-stone-50 border-stone-300 text-stone-800" : "bg-white/5 border-white/10"
                }`}
              >
                <div className="flex justify-between text-[11px] font-mono text-stone-600 dark:text-stone-400">
                  <span>SESSION ID:</span>
                  <span className="font-bold text-stone-900 dark:text-white">{successData.id}</span>
                </div>
                <div className="flex justify-between text-[11px] font-mono text-stone-600 dark:text-stone-400">
                  <span>EMAIL ID:</span>
                  <span className="font-bold text-[#D9534F]">{successData.email}</span>
                </div>
                <div className="flex justify-between text-[11px] font-mono text-stone-600 dark:text-stone-400">
                  <span>GDPR ERASURE:</span>
                  <span className="font-bold text-emerald-600">Active (Deletable anytime)</span>
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-3">
                <button
                  onClick={onClose}
                  className={`px-5 py-2.5 text-xs font-mono uppercase tracking-wider rounded-full border transition-all ${
                    isLightMode
                      ? "border-stone-300 hover:bg-stone-100 text-stone-800 font-bold"
                      : "border-white/20 hover:bg-white/10 text-white"
                  }`}
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
