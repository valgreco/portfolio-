import { NextRequest, NextResponse } from "next/server";

// Sends a "call request" to Valeria without ever exposing her email to the
// client: the address lives only in CONTACT_EMAIL (server-side). The requester's
// email comes in from the form and is set as reply-to, so Valeria can respond.
export async function POST(req: NextRequest) {
  try {
    const { name, company, email, reason } = await req.json();

    if (!name || !company) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const to = process.env.CONTACT_EMAIL;
    if (!apiKey || !to) {
      console.warn("RESEND_API_KEY or CONTACT_EMAIL not set: skipping call-request email.");
      return NextResponse.json({ ok: true, notified: false });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Portfolio <onboarding@resend.dev>",
        to: [to],
        ...(email ? { reply_to: email } : {}),
        subject: `Call request from ${name}${company ? ` (${company})` : ""}`,
        text: `Someone wants to book a call.\n\nName: ${name}\nCompany: ${company}\nEmail: ${email || "(not provided)"}\nReason: ${reason || "(not provided)"}\n\nTime: ${new Date().toISOString()}`,
      }),
    });

    if (!res.ok) {
      console.error("Resend error:", await res.text());
      return NextResponse.json({ ok: true, notified: false });
    }
    return NextResponse.json({ ok: true, notified: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
