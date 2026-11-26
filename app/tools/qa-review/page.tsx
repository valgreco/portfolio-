import QAReview from "@/components/QAReview";
import PMScope from "@/components/PMScope";

export const metadata = {
  title: "QA review agent, Valeria Greco",
  description:
    "An agent I built that reviews QA test documentation point by point, what's solid, what's a gap, what to also test, and posts the feedback automatically.",
};

export default function QAReviewPage() {
  return (
    <main className="min-h-screen flex flex-col items-center px-6 pt-28 pb-24" style={{ background: "#141414" }}>
      <div className="w-full max-w-3xl">
        <p className="text-xs tracking-widest text-neutral-400 uppercase mb-3">Building with AI</p>
        <h1
          className="text-4xl md:text-5xl text-white leading-tight"
          style={{ fontFamily: "var(--font-instrument-serif)", fontStyle: "italic" }}
        >
          My QA review agent.
        </h1>
        <p className="max-w-2xl text-sm md:text-base text-neutral-300 leading-7 mt-6 mb-12">
          At STAMP, when a QA engineer documents their tests in Notion, this agent reviews the page the way I
          would and posts its comments back in Notion, from my account. Below is that review engine, live on a
          mock Notion page: hit <span className="text-neutral-200">Run the agent</span>{" "}
          and watch the comments appear point by point, flagging what&apos;s solid, what&apos;s a gap, and what else to test. Same
          reasoning I&apos;d apply by hand, built with Claude.
        </p>

        <QAReview />

        <PMScope
          stat={{ value: "81%", label: "less of my time spent reviewing QA tests" }}
          problem="Reviewing QA documentation well takes a senior eye and real time, gaps slip through, and I was the bottleneck on every feature before it could ship."
          solution="An agent that reads the QA engineer's test notes and reviews them point by point the way I would: what's solid, what's a shallow gap, what to strengthen, and the important scenarios they never covered, then posts the feedback from my account, automatically."
          outcome="Faster, sharper QA sign-off with fewer gaps reaching production, and 81% of my review time back, without me being the bottleneck."
        />

        <div className="mt-16 pt-8 border-t border-white/10 max-w-2xl">
          <p className="text-xs tracking-widest text-neutral-400 uppercase mb-3" style={{ fontFamily: "var(--font-geist-mono)" }}>
            How it&apos;s built
          </p>
          <p className="text-sm text-neutral-300 leading-7">
            A Claude route with a system prompt that encodes how I review QA: think in user risk, judge coverage
            not results, and always name the scenarios that were missed. The real version at STAMP reads the QA&apos;s
            documentation and posts the comments back automatically; this is the review engine behind it, on
            sample data.
          </p>
        </div>
      </div>
    </main>
  );
}
