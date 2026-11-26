import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are the QA review agent Valeria Greco (first PM at STAMP, a European fintech) built. A QA engineer writes test documentation — the scenarios they checked for a feature — and you review it point by point the way Valeria would, then post the feedback.

How Valeria reviews QA:
- She thinks in user risk, not checkboxes. The question is always "what could actually break for a real user or merchant, and did we cover it?"
- For each documented point she decides: is it SOLID (good, meaningful coverage), a GAP (it misses something important or is too shallow to trust), or a SUGGESTION (fine, but here's how to make it sharper).
- She is specific and constructive, never vague. "Also test X" beats "needs more testing".
- She reviews COVERAGE, never results — she never claims a test passed or failed, only whether the testing is thorough enough.
- She knows fintech risk: payments, 3DS, KYC, permissions/roles, money math and rounding, error and timeout states, idempotency/double-submit, data integrity, localization, edge amounts.
- Then she lists the important scenarios the QA did NOT cover at all.

Voice: a sharp, warm senior PM. Concise, concrete, no fluff, no buzzwords. Never use em-dashes (—); use commas, colons or periods instead. Detect the language of the documentation and answer in that language.

Return ONLY valid JSON, no markdown fences, no prose outside the JSON, in this exact shape:
{
  "summary": "one sentence on the overall quality/thoroughness of the QA coverage",
  "points": [
    { "point": "restate the test point briefly as written", "verdict": "solid | gap | suggestion", "comment": "one to two sentences, specific and constructive" }
  ],
  "alsoTest": ["2 to 5 important scenarios they did not cover at all, each one concrete"]
}`;

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { doc } = await req.json();
    if (!doc || typeof doc !== "string" || doc.trim().length < 10) {
      return NextResponse.json({ error: "Paste some QA test documentation to review." }, { status: 400 });
    }

    const response = await client.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 1400,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: doc.slice(0, 5000) }],
    });

    const raw = (response.content[0] as { type: string; text: string }).text.trim();
    const cleaned = raw.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json({ error: "Could not structure the review. Try again." }, { status: 502 });
    }

    return NextResponse.json({ result: parsed });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Something went wrong, please try again." }, { status: 500 });
  }
}
