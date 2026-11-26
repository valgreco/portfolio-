"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { track } from "@vercel/analytics";
import { CheckCircle2, AlertTriangle, Lightbulb } from "lucide-react";

type Verdict = "solid" | "gap" | "suggestion";
type Point = { point: string; verdict: Verdict; comment: string };
type Result = { summary: string; points: Point[]; alsoTest: string[] };

const SAMPLE = `Feature: Refund flow (merchant portal)

Tested:
1. Merchant can issue a full refund on a settled payment.
2. The refund appears in the transactions list with status "Refunded".
3. The refund button is hidden for payments older than 90 days.
4. A confirmation modal appears before the refund is sent.
5. The customer receives an email receipt after a successful refund.`;

const THINKING = [
  "Reading the QA doc...",
  "Checking each point for real user risk...",
  "Finding the gaps...",
  "Commenting...",
];

const VERDICT: Record<Verdict, { label: string; cls: string; Icon: React.ElementType }> = {
  solid: { label: "Solid", cls: "text-emerald-200 bg-emerald-500/15 border-emerald-400/30", Icon: CheckCircle2 },
  gap: { label: "Gap", cls: "text-amber-200 bg-amber-500/15 border-amber-400/30", Icon: AlertTriangle },
  suggestion: { label: "Suggestion", cls: "text-blue-200 bg-blue-500/15 border-blue-400/30", Icon: Lightbulb },
};

function docTitle(doc: string) {
  const m = doc.match(/feature:\s*(.+)/i);
  return m ? `QA · ${m[1].trim()}` : "QA · test documentation";
}

function Avatar() {
  return (
    <div className="w-5 h-5 rounded-full overflow-hidden shrink-0 border border-white/10" style={{ filter: "grayscale(100%)" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/valeria.jpg" alt="" className="w-full h-full object-cover" style={{ objectPosition: "center 10%" }} />
    </div>
  );
}

function Comment({ verdict, children }: { verdict?: Verdict; children: React.ReactNode }) {
  const v = verdict ? VERDICT[verdict] : null;
  return (
    <div className="mt-2 flex gap-2.5 rounded-lg bg-[#202020] border border-white/5 px-3 py-2.5">
      <Avatar />
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-[11px] text-neutral-200">Valeria</span>
          <span className="text-[9px] uppercase tracking-wide text-neutral-500 border border-white/10 rounded-full px-1.5 py-0.5" style={{ fontFamily: "var(--font-geist-mono)" }}>
            AI agent
          </span>
          {v && (
            <span className={`inline-flex items-center gap-1 text-[9px] uppercase tracking-wide border rounded-full px-1.5 py-0.5 ${v.cls}`} style={{ fontFamily: "var(--font-geist-mono)" }}>
              <v.Icon size={9} strokeWidth={2.2} aria-hidden="true" /> {v.label}
            </span>
          )}
        </div>
        <div className="text-sm text-neutral-400 leading-6">{children}</div>
      </div>
    </div>
  );
}

export default function QAReview() {
  const [doc, setDoc] = useState(SAMPLE);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);

  async function run() {
    const value = doc.trim();
    if (value.length < 10 || loading) return;
    setLoading(true);
    setError("");
    setResult(null);
    setStep(0);
    track("qa_review_run");
    const stepper = setInterval(() => setStep((s) => Math.min(s + 1, THINKING.length - 1)), 700);
    try {
      const res = await fetch("/api/qa-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc: value }),
      });
      const data = await res.json();
      if (!res.ok || !data.result) setError(data.error || "Something went wrong, please try again.");
      else setResult(data.result as Result);
    } catch {
      setError("Something went wrong, please try again.");
    } finally {
      clearInterval(stepper);
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-2xl">
      {/* Notion-style page */}
      <div className="rounded-2xl border border-white/10 bg-[#191919] overflow-hidden">
        {/* page top bar */}
        <div className="px-4 py-2.5 border-b border-white/5 flex items-center gap-2 text-xs text-neutral-500" style={{ fontFamily: "var(--font-geist-mono)" }}>
          <span aria-hidden="true">📄</span>
          <span className="text-neutral-400">{docTitle(doc)}</span>
          <span className="ml-auto inline-flex items-center gap-1.5 text-[10px] text-neutral-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" /> Notion
          </span>
        </div>

        <div className="p-5">
          {!result ? (
            <>
              <textarea
                className="w-full bg-transparent text-sm text-[#f5f5f5] placeholder-neutral-600 outline-none resize-none leading-7"
                style={{ fontFamily: "var(--font-geist-mono)" }}
                rows={9}
                value={doc}
                onChange={(e) => setDoc(e.target.value)}
                aria-label="QA test documentation"
              />
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
                <span className="text-xs text-neutral-500">The agent comments from Valeria&apos;s account</span>
                <button
                  onClick={run}
                  disabled={loading || doc.trim().length < 10}
                  className="group inline-flex items-center gap-2 text-sm font-medium text-[#0c0c0c] bg-blue-300 hover:bg-blue-200 rounded-lg px-4 py-2.5 transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading ? "Reviewing…" : "Run the agent"}
                  <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
                </button>
              </div>

              {loading && (
                <div className="mt-5 flex flex-col gap-2" style={{ fontFamily: "var(--font-geist-mono)" }}>
                  {THINKING.slice(0, step + 1).map((s, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} className="text-xs text-neutral-500 flex items-center gap-2">
                      <span className={i === step ? "text-blue-300" : "text-neutral-700"}>{i === step ? "›" : "✓"}</span>
                      {s}
                    </motion.div>
                  ))}
                </div>
              )}

              {error && <p className="mt-5 text-sm text-neutral-400" style={{ fontFamily: "var(--font-geist-mono)" }}>&gt; {error}</p>}
            </>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
              <p className="text-sm text-neutral-300 leading-7 mb-5 pb-5 border-b border-white/5">{result.summary}</p>

              <div className="flex flex-col gap-5">
                {result.points.map((p, i) => (
                  <div key={i}>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2, delay: 0.2 + i * 0.6 }}
                      className="flex gap-2 text-sm text-neutral-200 leading-6"
                    >
                      <span className="text-neutral-600" style={{ fontFamily: "var(--font-geist-mono)" }}>{i + 1}.</span>
                      <span>{p.point}</span>
                    </motion.div>
                    {/* the comment "posts" a beat after the line, one test at a time */}
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1], delay: 0.45 + i * 0.6 }}
                      className="pl-5"
                    >
                      <Comment verdict={p.verdict}>{p.comment}</Comment>
                    </motion.div>
                  </div>
                ))}
              </div>

              {result.alsoTest?.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1], delay: 0.45 + result.points.length * 0.6 }}
                  className="mt-6 pt-5 border-t border-white/5"
                >
                  <Comment>
                    <p className="text-neutral-300 mb-1.5">A few important cases not covered yet:</p>
                    <ul className="flex flex-col gap-1.5">
                      {result.alsoTest.map((t, i) => (
                        <li key={i} className="flex gap-2"><span className="text-amber-300/70 mt-px">+</span><span>{t}</span></li>
                      ))}
                    </ul>
                  </Comment>
                </motion.div>
              )}

              <button onClick={() => setResult(null)} className="mt-6 text-xs text-neutral-500 hover:text-white transition-colors duration-200">
                ← Edit the doc
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
