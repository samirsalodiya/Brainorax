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
    const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 42;
    const contentWidth = pageWidth - margin * 2;
    const ink = [19, 30, 61] as const;
    const muted = [83, 99, 128] as const;
    const indigo = [57, 51, 190] as const;
    const pale = [243, 246, 255] as const;
    const border = [218, 225, 240] as const;
    let y = 0;

    const addPageHeader = (cover = false) => {
      const height = cover ? 122 : 72;
      doc.setFillColor(...indigo);
      doc.roundedRect(28, 25, pageWidth - 56, height, 15, 15, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(207, 226, 255);
      doc.text("BRAINORAX  /  PARTNER PROGRAM", margin, 49);
      doc.setFontSize(cover ? 24 : 14);
      doc.setTextColor(255, 255, 255);
      doc.text(cover ? "Partnership Proposal" : "Partner Proposal", margin, cover ? 82 : 76);
      doc.setFontSize(9);
      doc.setTextColor(235, 240, 255);
      doc.text(`${proposal.proposal_code}  ·  ${proposal.company}`, margin, cover ? 103 : 91);
      if (cover) {
        const validText = `Valid through ${new Date(proposal.expires_at).toLocaleDateString("en-IN")}`;
        doc.text(validText, pageWidth - margin - doc.getTextWidth(validText), 49);
        doc.setFontSize(10);
        doc.text("Prepared for", margin, 119);
        doc.setFont("helvetica", "bold");
        doc.text(proposal.partner_name, margin + 58, 119);
      }
      y = cover ? 168 : 100;
    };

    const ensureSpace = (height: number) => {
      if (y + height <= pageHeight - 58) return;
      doc.addPage();
      addPageHeader(false);
    };

    const addSection = (title: string) => {
      ensureSpace(38);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(...ink);
      doc.text(title, margin, y + 12);
      doc.setDrawColor(...border);
      doc.setLineWidth(0.8);
      doc.line(margin, y + 19, pageWidth - margin, y + 19);
      y += 31;
    };

    const addCard = (title: string, body: string, x = margin, width = contentWidth, options: { fill?: readonly [number, number, number]; accent?: readonly [number, number, number]; fontSize?: number; minHeight?: number } = {}) => {
      const fontSize = options.fontSize ?? 9.5;
      const textWidth = width - 28;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(fontSize);
      const lines = doc.splitTextToSize(body, textWidth) as string[];
      const lineHeight = fontSize * 1.48;
      const maxLinesPerCard = Math.max(8, Math.floor((pageHeight - 190) / lineHeight));
      const chunks: string[][] = [];
      for (let i = 0; i < lines.length; i += maxLinesPerCard) chunks.push(lines.slice(i, i + maxLinesPerCard));
      if (!chunks.length) chunks.push([""]);
      chunks.forEach((chunk, index) => {
        const boxHeight = Math.max(options.minHeight ?? 0, 39 + chunk.length * lineHeight);
        ensureSpace(boxHeight + 8);
        doc.setFillColor(...(options.fill ?? [255, 255, 255]));
        doc.setDrawColor(...border);
        doc.roundedRect(x, y, width, boxHeight, 10, 10, "FD");
        if (options.accent) {
          doc.setFillColor(...options.accent);
          doc.roundedRect(x, y, 4, boxHeight, 2, 2, "F");
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(...(options.accent ?? indigo));
        doc.text(index === 0 ? title : `${title} (continued)`, x + 14, y + 17);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(fontSize);
        doc.setTextColor(...ink);
        doc.text(chunk, x + 14, y + 34, { lineHeightFactor: 1.48 });
        y += boxHeight + 9;
      });
    };

    const addCardRow = (cards: Array<{ title: string; body: string; fill?: readonly [number, number, number]; accent?: readonly [number, number, number] }>) => {
      const gap = 12;
      const cardWidth = (contentWidth - gap * (cards.length - 1)) / cards.length;
      const prepared = cards.map((card) => {
        doc.setFont("helvetica", "normal"); doc.setFontSize(9.2);
        const lines = doc.splitTextToSize(card.body, cardWidth - 28) as string[];
        return { ...card, lines, height: Math.max(84, 39 + lines.length * 13.6) };
      });
      const rowHeight = Math.max(...prepared.map((card) => card.height));
      ensureSpace(rowHeight + 12);
      prepared.forEach((card, index) => {
        const x = margin + index * (cardWidth + gap);
        doc.setFillColor(...(card.fill ?? [255, 255, 255])); doc.setDrawColor(...border);
        doc.roundedRect(x, y, cardWidth, rowHeight, 10, 10, "FD");
        if (card.accent) { doc.setFillColor(...card.accent); doc.roundedRect(x, y, 4, rowHeight, 2, 2, "F"); }
        doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(...(card.accent ?? indigo)); doc.text(card.title, x + 14, y + 19);
        doc.setFont("helvetica", "normal"); doc.setFontSize(9.2); doc.setTextColor(...ink); doc.text(card.lines, x + 14, y + 40, { lineHeightFactor: 1.48 });
      });
      y += rowHeight + 12;
    };

    const addFooter = () => {
      const pageCount = doc.getNumberOfPages();
      for (let page = 1; page <= pageCount; page += 1) {
        doc.setPage(page);
        doc.setDrawColor(...border); doc.line(margin, pageHeight - 42, pageWidth - margin, pageHeight - 42);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...muted);
        doc.text("PRIVATE PARTNER PROPOSAL  ·  Keep this signed record for your files", margin, pageHeight - 27);
        const pageLabel = `${page} / ${pageCount}`;
        doc.text(pageLabel, pageWidth - margin - doc.getTextWidth(pageLabel), pageHeight - 27);
      }
    };

    const details = proposal.proposal_data;
    addPageHeader(true);
    addSection("PARTNER AND COMMERCIAL SUMMARY");
    addCardRow([
      { title: "PARTNER DETAILS", body: [proposal.partner_name, proposal.company, proposal.email, proposal.phone].filter((value) => typeof value === "string" && value.trim() && value !== "undefined").join("\n"), fill: pale, accent: indigo },
      { title: details.planName.toUpperCase(), body: `Partner subscription\n${cash(details.monthlyPartnerFee)} per month\n\nCommission on eligible paid school sales\n${details.commissionPercent}%`, fill: [239, 250, 255], accent: [0, 127, 166] },
    ]);

    addSection("SCHOOL PLANS · ANNUAL PRICING");
    const pricingCards = details.schoolPlans.map((plan) => ({
      title: `${plan.seats} STUDENT SEATS`,
      body: `${cash(plan.basePrice)}\nAnnual base price\n+ ${plan.gstPercent}% GST where applicable`,
      fill: [249, 250, 255] as const,
      accent: indigo,
    }));
    addCardRow(pricingCards);

    addSection("PAYMENTS AND COMMISSION PAYOUT");
    addCard("PAYMENT FLOW", details.paymentFlow, margin, contentWidth, { fill: [248, 250, 255], accent: indigo, minHeight: 58 });
    addCard("PAYOUT TIMING", details.payoutTerms, margin, contentWidth, { fill: [239, 250, 255], accent: [0, 127, 166], minHeight: 58 });

    doc.addPage();
    addPageHeader(false);
    addSection("WORKING TOGETHER");
    addCardRow([
      { title: "PARTNER RESPONSIBILITIES", body: details.responsibilities, fill: [255, 255, 255], accent: indigo },
      { title: "PRIVACY AND LEARNER DATA", body: details.privacy, fill: [255, 255, 255], accent: [0, 127, 166] },
    ]);
    addSection("TERM AND VALIDITY");
    addCard("PROPOSAL TERMS", details.term, margin, contentWidth, { fill: pale, accent: indigo, minHeight: 68 });
    if (details.customTerms?.trim()) {
      addSection("ADDITIONAL AGREED TERMS");
      addCard("CUSTOM TERMS", details.customTerms, margin, contentWidth, { fill: [255, 250, 240], accent: [217, 119, 6], fontSize: 9.2 });
    }

    if (proposal.status === "signed") {
      addSection("ACCEPTANCE AND SIGNATURES");
      ensureSpace(142);
      doc.setFillColor(232, 250, 241); doc.setDrawColor(134, 217, 174);
      doc.roundedRect(margin, y, contentWidth, 38, 10, 10, "FD");
      doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(13, 105, 67);
      doc.text("PROPOSAL ACCEPTED  ·  PARTNER SIGNATURE RECORDED", margin + 15, y + 24);
      y += 48;
      const gap = 12; const signatureWidth = (contentWidth - gap) / 2; const boxHeight = 105;
      doc.setFillColor(255, 255, 255); doc.setDrawColor(...border); doc.roundedRect(margin, y, signatureWidth, boxHeight, 10, 10, "FD");
      doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...muted); doc.text("PARTNER · ELECTRONIC ACCEPTANCE", margin + 13, y + 17);
      doc.setFont("times", "italic"); doc.setFontSize(18); doc.setTextColor(...indigo); doc.text(proposal.signer_full_name || "", margin + 13, y + 46);
      doc.setDrawColor(...border); doc.line(margin + 13, y + 55, margin + signatureWidth - 13, y + 55);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...ink);
      doc.text(`Email: ${proposal.signer_email || "Not provided"}`, margin + 13, y + 71);
      doc.text(`Accepted: ${new Date(proposal.signed_at || "").toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`, margin + 13, y + 87);

      const secondX = margin + signatureWidth + gap;
      doc.setFillColor(255, 255, 255); doc.setDrawColor(...border); doc.roundedRect(secondX, y, signatureWidth, boxHeight, 10, 10, "FD");
      doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...muted); doc.text("BRAINORAX · AUTHORIZED COUNTERSIGNATURE", secondX + 13, y + 17);
      doc.setDrawColor(151, 163, 184); doc.line(secondX + 13, y + 56, secondX + signatureWidth - 13, y + 56);
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...muted);
      doc.text("Authorized representative", secondX + 13, y + 73);
      doc.text("Signature / date", secondX + 13, y + 89);
      y += boxHeight + 11;
      doc.setFont("helvetica", "normal"); doc.setFontSize(8); doc.setTextColor(...muted);
      const noteLines = doc.splitTextToSize(details.signatureNote, contentWidth) as string[];
      ensureSpace(noteLines.length * 11 + 32);
      doc.text(noteLines, margin, y, { lineHeightFactor: 1.35 });
      y += noteLines.length * 11 + 12;

      ensureSpace(42);
      const buttonY = y;
      doc.setFillColor(...indigo); doc.roundedRect(margin, buttonY, contentWidth, 34, 9, 9, "F");
      const cta = "OPEN SIGNED PROPOSAL ONLINE";
      doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(255, 255, 255);
      const ctaX = (pageWidth - doc.getTextWidth(cta)) / 2;
      doc.text(cta, ctaX, buttonY + 22);
      doc.link(margin, buttonY, contentWidth, 34, { url: window.location.href });
      y += 45;
    }

    addFooter();
    doc.setProperties({
      title: `Brainorax Partner Proposal ${proposal.proposal_code}`,
      subject: `Partner proposal for ${proposal.company}`,
      author: "Brainorax Partner Program",
      creator: "Brainorax",
    });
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
