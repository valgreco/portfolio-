// A compact "problem / solution / outcome" frame shown under an interactive
// tool demo, so each tool reads as a product decision, not just a toy.

function Row({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <div className="mb-1.5">
        <span className="text-lg text-white" style={{ fontFamily: "var(--font-instrument-serif)", fontStyle: "italic" }}>
          {label}
        </span>
      </div>
      <p className="text-sm text-neutral-300 leading-7">{text}</p>
    </div>
  );
}

export default function PMScope({
  problem,
  solution,
  outcome,
  stat,
}: {
  problem: string;
  solution: string;
  outcome: string;
  stat?: { value: string; label: string };
}) {
  return (
    <div className="mt-16 pt-8 border-t border-white/10 max-w-2xl">
      <p className="text-xs tracking-widest text-neutral-400 uppercase mb-6" style={{ fontFamily: "var(--font-geist-mono)" }}>
        The PM scope
      </p>

      {stat && (
        <div className="flex items-baseline gap-3 mb-8">
          <span className="text-4xl text-white" style={{ fontFamily: "var(--font-geist-mono)" }}>{stat.value}</span>
          <span className="text-sm text-neutral-400">{stat.label}</span>
        </div>
      )}

      <div className="flex flex-col gap-6">
        <Row label="Problem" text={problem} />
        <Row label="Solution" text={solution} />
        <Row label="Outcome" text={outcome} />
      </div>
    </div>
  );
}
