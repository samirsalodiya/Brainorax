"use client";

import { useEffect, useState } from "react";

type Proposal = {
  proposal_code: string; status: "sent" | "viewed" | "signed" | "expired";
  partner_name: string; company: string; email: string; phone: string; proposal_data: {
    planName: string; monthlyPartnerFee: number; commissionPercent: number;
    schoolPlans: Array<{ name: string; seats: number; basePrice: number; gstPercent: number }>;
    payoutTerms: string; paymentFlow: string; responsibilities: string; privacy: string;
    customTerms?: string; term: string; signatureNote: string;
  }; expires_at: string; created_at: string; signed_at: string | null;
  signer_full_name: string | null; signer_email: string | null;
};

const cash = (value: number) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export function PartnerProposalView({ token }: { token: string }) {
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [signature, setSignature] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/partner-proposals/${encodeURIComponent(token)}`).then(async (response) => {
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not open proposal.");
      setProposal(body.proposal);
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "Could not open proposal.")).finally(() => setLoading(false));
  }, [token]);

  async function signProposal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch(`/api/partner-proposals/${encodeURIComponent(token)}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, signature, accepted }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not record your acceptance.");
      setProposal(body.proposal);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Network error."); }
    finally { setBusy(false); }
  }

  async function downloadPdf() {
    if (!proposal) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const left = 48; const right = 547; let y = 54;
    const addHeading = (text: string) => { if (y > 735) { doc.addPage(); y = 54; } doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(55, 48, 163); doc.text(text, left, y); y += 19; };
    const addText = (text: string) => { doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(35, 43, 60); const lines = doc.splitTextToSize(text, right - left); if (y + lines.length * 14 > 770) { doc.addPage(); y = 54; } doc.text(lines, left, y); y += lines.length * 14 + 8; };
    doc.setFillColor(40, 48, 130); doc.roundedRect(34, 28, 527, 76, 12, 12, "F");
    doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.setTextColor(255, 255, 255); doc.text("BRAINORAX · PARTNER PROPOSAL", left, 58);
    doc.setFontSize(10); doc.text(proposal.proposal_code, left, 80); doc.text(`Valid through ${new Date(proposal.expires_at).toLocaleDateString("en-IN")}`, 360, 80); y = 130;
    addHeading("PARTNER DETAILS"); addText(`${proposal.partner_name} · ${proposal.company}\n${proposal.email} · ${proposal.phone}`);
    addHeading("PARTNERSHIP COMMERCIALS"); addText(`${proposal.proposal_data.planName}\nMonthly partner subscription: ${cash(proposal.proposal_data.monthlyPartnerFee)}\nCommission: ${proposal.proposal_data.commissionPercent}% on eligible paid school sales.`);
    addText("Illustrative school plans (annual base price; GST shown separately where applicable):");
    proposal.proposal_data.schoolPlans.forEach((plan) => addText(`${plan.name} · ${plan.seats} student seats · ${cash(plan.basePrice)} + GST (${plan.gstPercent}%)`));
    addHeading("PAYMENT AND PAYOUT"); addText(proposal.proposal_data.paymentFlow); addText(proposal.proposal_data.payoutTerms);
    addHeading("RESPONSIBILITIES AND DATA"); addText(proposal.proposal_data.responsibilities); addText(proposal.proposal_data.privacy);
    addHeading("TERM AND ACCEPTANCE"); addText(proposal.proposal_data.term);
    if (proposal.proposal_data.customTerms) { addHeading("CUSTOM TERMS"); addText(proposal.proposal_data.customTerms); }
    if (proposal.status === "signed") {
      addHeading("ELECTRONIC ACCEPTANCE RECORD");
      doc.setFont("times", "italic"); doc.setFontSize(20); doc.setTextColor(40, 48, 130); doc.text(proposal.signer_full_name || "", left, y); y += 25;
      doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(35, 43, 60);
      addText(`Signed by ${proposal.signer_full_name} (${proposal.signer_email})\nAccepted: ${new Date(proposal.signed_at || "").toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })}\nProposal reference: ${proposal.proposal_code}`);
      addText(proposal.proposal_data.signatureNote);
    }
    doc.save(`${proposal.proposal_code}-${proposal.company.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.pdf`);
  }

  if (loading) return <main className="mx-auto max-w-3xl p-6 text-center text-slate-600">Loading partner proposal…</main>;
  if (error && !proposal) return <main className="mx-auto max-w-2xl p-6"><section className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xl"><h1 className="text-2xl font-black text-slate-900">Proposal unavailable</h1><p className="mt-3 text-sm text-rose-700">{error}</p></section></main>;
  if (!proposal) return null;
  const details = proposal.proposal_data;
  return <main className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6">
    <section className="rounded-3xl bg-gradient-to-r from-indigo-700 to-cyan-700 p-6 text-white shadow-xl sm:p-9"><p className="text-xs font-black uppercase tracking-[.2em]">Brainorax · Partner Program</p><h1 className="mt-3 text-3xl font-black sm:text-4xl">Partnership proposal</h1><p className="mt-2 text-sm text-white/85">{proposal.proposal_code} · Prepared for {proposal.company}</p><p className="mt-1 text-xs text-white/80">Valid until {new Date(proposal.expires_at).toLocaleDateString("en-IN", { dateStyle: "long" })}</p></section>
    <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-7"><div><h2 className="font-black text-slate-900">Partner details</h2><p className="mt-2 text-sm text-slate-700">{proposal.partner_name} · {proposal.company}</p><p className="text-sm text-slate-600">{proposal.email} · {proposal.phone}</p></div><div className="rounded-xl bg-indigo-50 p-4"><h2 className="font-black text-indigo-950">{details.planName}</h2><p className="mt-1 text-sm text-slate-700">Partner subscription: <b>{cash(details.monthlyPartnerFee)}/month</b></p><p className="text-sm text-slate-700">Partner commission: <b>{details.commissionPercent}%</b> on eligible paid school sales</p></div></section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><h2 className="text-lg font-black text-slate-950">School plan prices</h2><p className="mt-1 text-xs text-slate-500">Annual base prices; GST is additional where applicable.</p><div className="mt-4 grid gap-3 sm:grid-cols-3">{details.schoolPlans.map((plan) => <article key={plan.seats} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs font-bold text-slate-600">{plan.seats} student seats</p><p className="mt-1 text-xl font-black text-slate-950">{cash(plan.basePrice)}</p><p className="text-xs text-slate-600">+ {plan.gstPercent}% GST where applicable</p></article>)}</div><h3 className="mt-6 font-black text-slate-900">Payment and commission payout</h3><p className="mt-2 text-sm leading-6 text-slate-700">{details.paymentFlow}</p><p className="mt-2 text-sm leading-6 text-slate-700">{details.payoutTerms}</p></section>
    <section className="grid gap-4 sm:grid-cols-2"><article className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-black text-slate-950">Responsibilities</h2><p className="mt-2 text-sm leading-6 text-slate-700">{details.responsibilities}</p></article><article className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-black text-slate-950">Privacy and data</h2><p className="mt-2 text-sm leading-6 text-slate-700">{details.privacy}</p></article></section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><h2 className="font-black text-slate-950">Term and validity</h2><p className="mt-2 text-sm leading-6 text-slate-700">{details.term}</p>{details.customTerms && <><h3 className="mt-5 font-black text-slate-950">Additional agreed terms</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{details.customTerms}</p></>}</section>
    {proposal.status === "signed" ? <section className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5"><h2 className="font-black text-emerald-950">Proposal accepted</h2><p className="mt-1 text-sm text-emerald-900">Signed by {proposal.signer_full_name} · {proposal.signer_email} · {new Date(proposal.signed_at || "").toLocaleString("en-IN")}</p><button onClick={downloadPdf} className="mt-4 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-black text-white hover:bg-emerald-800">Download signed proposal PDF</button></section> : <form onSubmit={signProposal} className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sm:p-7"><div><h2 className="text-xl font-black text-slate-950">Review and accept</h2><p className="mt-1 text-xs leading-5 text-slate-500">Enter the email this proposal was sent to. Your typed signature and acceptance time will be recorded.</p></div><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold text-slate-700">Full name<input required minLength={2} maxLength={120} autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" /></label><label className="text-xs font-bold text-slate-700">Proposal email<input required type="email" maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" /></label></div><label className="block text-xs font-bold text-slate-700">Type your signature<input required minLength={2} maxLength={120} value={signature} onChange={(event) => setSignature(event.target.value)} placeholder="Type your full name as your electronic signature" className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-serif text-xl italic text-indigo-900" /></label><label className="flex items-start gap-2 text-xs leading-5 text-slate-700"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-0.5"/>I have reviewed the terms above and agree to this proposal. I consent to recording my typed signature, email, acceptance time, and browser details as an electronic acceptance record.</label>{error && <p role="alert" className="text-sm font-bold text-rose-700">{error}</p>}<button disabled={busy} className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-black text-white hover:bg-indigo-700 disabled:opacity-50">{busy ? "Recording acceptance…" : "Accept and sign proposal"}</button><p className="text-[10px] leading-5 text-slate-500">{details.signatureNote}</p></form>}
    <footer className="text-center text-[10px] leading-5 text-slate-500">Keep this private signing link secure. The proposal is informational until both parties complete any separately required contract or payment steps.</footer>
  </main>;
}
