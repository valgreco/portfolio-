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
  "Reading the test documentation...",
  "Checking each point for real user risk...",
  "Finding the gaps...",
  "Writing the review...",
];

const VERDICT: Record<Verdict, { label: string; cls: string; Icon: React.ElementType }> = {
  solid: { label: "Solid", cls: "text-emerald-200 bg-emerald-500/15 border-emerald-400/30", Icon: CheckCircle2 },
  gap: { label: "Gap", cls: "text-amber-200 bg-amber-500/15 border-amber-400/30", Icon: AlertTriangle },
  suggestion: { label: "Suggestion", cls: "text-blue-200 bg-blue-500/15 border-blue-400/30", Icon: Lightbulb },
};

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
      <form
        onSubmit={(e) => { e.preventDefault(); run(); }}
        className="rounded-3xl bg-[#1c1c1c] border border-white/5 p-6"
      >
        <p className="text-xs text-neutral-400 mb-3" style={{ fontFamily: "var(--font-geist-mono)" }}>
          A QA engineer&apos;s test notes (edit them, or try your own):
        </p>
        <textarea
          className="w-full bg-transparent text-sm text-[#f5f5f5] placeholder-neutral-600 outline-none resize-none leading-7"
          style={{ fontFamily: "var(--font-geist-mono)" }}
          rows={9}
          value={doc}
          onChange={(e) => setDoc(e.target.value)}
        />
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-neutral-500">Runs on Claude, with Valeria&apos;s QA review approach</span>
          <button
            type="submit"
            disabled={loading || doc.trim().length < 10}
            className="group text-sm text-[#f5f5f5]/80 hover:text-white transition-colors duration-200 disabled:opacity-30"
          >
            {loading ? "Reviewing..." : "Run the review"}{" "}
            <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
          </button>
        </div>
      </form>

      {loading && (
        <div className="mt-6 flex flex-col gap-2" style={{ fontFamily: "var(--font-geist-mono)" }}>
          {THINKING.slice(0, step + 1).map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
              className="text-xs text-neutral-500 flex items-center gap-2"
            >
              <span className={i === step ? "text-blue-300" : "text-neutral-700"}>{i === step ? "›" : "✓"}</span>
              {s}
            </motion.div>
          ))}
        </div>
      )}

      {error && (
        <p className="mt-6 text-sm text-neutral-400" style={{ fontFamily: "var(--font-geist-mono)" }}>&gt; {error}</p>
      )}

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex flex-col gap-6"
        >
          <p className="text-sm text-neutral-200 leading-7 border-l-2 border-white/15 pl-4">{result.summary}</p>

          <div className="flex flex-col gap-3">
            {result.points.map((p, i) => {
              const v = VERDICT[p.verdict] ?? VERDICT.suggestion;
              return (
                <div key={i} className="rounded-2xl bg-[#1a1a1a] border border-white/5 p-4">
                  <div className="flex items-start gap-3">
                    <span className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wide border rounded-full px-2 py-1 shrink-0 ${v.cls}`} style={{ fontFamily: "var(--font-geist-mono)" }}>
                      <v.Icon size={11} strokeWidth={2} aria-hidden="true" /> {v.label}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm text-neutral-200 leading-6">{p.point}</p>
                      <p className="text-sm text-neutral-400 leading-6 mt-1">{p.comment}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {result.alsoTest?.length > 0 && (
            <div>
              <p className="text-xs tracking-widest text-neutral-400 uppercase mb-3" style={{ fontFamily: "var(--font-geist-mono)" }}>
                Also worth testing
              </p>
              <ul className="flex flex-col gap-2">
                {result.alsoTest.map((t, i) => (
                  <li key={i} className="flex gap-2 text-sm text-neutral-300 leading-6">
                    <span className="text-amber-300/70 mt-px">+</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={() => { setResult(null); }}
            className="self-start text-xs text-neutral-500 hover:text-white transition-colors duration-200"
          >
            ← Review another
          </button>
        </motion.div>
      )}
    </div>
  );
}
