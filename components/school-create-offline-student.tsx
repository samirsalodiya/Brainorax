"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/auth-client";
import { jsPDF } from "jspdf";

type Receipt = { id: string; code: string; schoolName: string; studentName: string; phone: string; category: string; paymentMethod: string; paymentReference: string; amountPaise: number; receiptNumber: string; confirmedAt: string };
type ReceiptRow = Omit<Receipt, "code" | "schoolName"> & { canDownload: boolean };
type ReceiptPdf = Omit<Receipt, "id">;
type ReceiptList = { receipts: ReceiptRow[]; totalReceipts: number };
const methods = [{ value: "cash", label: "Cash" }, { value: "upi", label: "UPI" }, { value: "bank_transfer", label: "Bank transfer" }, { value: "cheque", label: "Cheque" }, { value: "other", label: "Other" }];

function makeReceiptPdf(value: ReceiptPdf) {
  const pdf = new jsPDF({ unit: "mm", format: "a4" }); const w = pdf.internal.pageSize.getWidth();
  pdf.setFillColor(30,41,99); pdf.rect(0,0,w,43,"F"); pdf.setTextColor(255,255,255); pdf.setFont("helvetica","bold"); pdf.setFontSize(19); pdf.text(value.schoolName,18,20,{maxWidth:w-36}); pdf.setFont("helvetica","normal"); pdf.setFontSize(10); pdf.text("OFFICIAL OFFLINE PAYMENT RECEIPT",18,31);
  pdf.setTextColor(30,41,59); pdf.setFont("helvetica","bold"); pdf.setFontSize(17); pdf.text("Student Access Fee",18,61); pdf.setFont("helvetica","normal"); pdf.setFontSize(10); pdf.setTextColor(100,116,139); pdf.text(`Receipt no. ${value.receiptNumber}`,18,69); pdf.text(`Confirmed ${new Date(value.confirmedAt).toLocaleString("en-IN")}`,18,75);
  const rows: [string,string][] = [["Student name",value.studentName],["Mobile number",value.phone],["Category / class",value.category],["Payment method",methods.find(x=>x.value===value.paymentMethod)?.label || value.paymentMethod],["Payment reference",value.paymentReference],["Login password",value.code],["Sign-in link",`${window.location.origin}/school/member-login`]];
  let y=96; for (const [label,text] of rows) { pdf.setFont("helvetica","normal");pdf.setFontSize(10);pdf.setTextColor(100,116,139);pdf.text(label,18,y);pdf.setFont("helvetica","bold");pdf.setTextColor(30,41,59);pdf.text(pdf.splitTextToSize(text,w-82),82,y);y+=15;pdf.setDrawColor(241,245,249);pdf.line(18,y-5,w-18,y-5); }
  pdf.setFillColor(238,242,255);pdf.roundedRect(18,y+2,w-36,25,3,3,"F");pdf.setTextColor(67,56,202);pdf.setFont("helvetica","bold");pdf.setFontSize(11);pdf.text("AMOUNT RECEIVED",24,y+12);pdf.setFontSize(16);pdf.text(`INR ${(value.amountPaise/100).toLocaleString("en-IN",{minimumFractionDigits:2})}`,w-24,y+19,{align:"right"});
  pdf.setFont("helvetica","normal");pdf.setFontSize(9);pdf.setTextColor(100,116,139);pdf.text("Keep this receipt safe. The SCH code is the student's permanent password.",18,270,{maxWidth:w-36});
  pdf.save(`${value.studentName.replace(/[^a-z0-9]+/gi,"-")}-receipt-${value.receiptNumber}.pdf`);
}

export function SchoolCreateOfflineStudent({ categories }: { categories: string[] }) {
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [category, setCategory] = useState(categories[0] || "");
  const [method, setMethod] = useState("cash"); const [reference, setReference] = useState(""); const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [created, setCreated] = useState<Receipt | null>(null);
  const [receipts, setReceipts] = useState<ReceiptRow[]>([]); const [totalReceipts, setTotalReceipts] = useState(0); const [loadingReceipts, setLoadingReceipts] = useState(true); const [downloading, setDownloading] = useState("");
  const loadReceipts = useCallback(async () => { setLoadingReceipts(true); try { const result = await api<ReceiptList>("/api/school/offline-students"); setReceipts(result.receipts); setTotalReceipts(result.totalReceipts); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load receipt history."); } finally { setLoadingReceipts(false); } }, []);
  useEffect(() => { void loadReceipts(); }, [loadReceipts]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setCreated(null);
    try { const result = await api<Receipt>("/api/school/offline-students", { method: "POST", body: JSON.stringify({ name, phone, category, paymentMethod: method, paymentReference: reference, confirmed }) }); setCreated(result); setName(""); setPhone(""); setReference(""); setConfirmed(false); await loadReceipts(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not create the student account."); }
    finally { setBusy(false); }
  }
  async function redownload(row: ReceiptRow) {
    setDownloading(row.id); setError("");
    try { const receipt = await api<ReceiptPdf>(`/api/school/offline-students?receiptId=${encodeURIComponent(row.id)}`); makeReceiptPdf(receipt); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not prepare this receipt."); }
    finally { setDownloading(""); }
  }
  return <div className="space-y-5">
    <form onSubmit={submit} className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm dark:border-emerald-900 dark:bg-slate-950">
      <p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-700 dark:text-emerald-300">Offline student enrollment</p><h2 className="mt-1 text-lg font-extrabold">Create student account after receiving payment</h2><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Enter the student&apos;s details and the verified school payment reference. The receipt gives the student their mobile login and permanent 12-digit SCH password.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold">Student name<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 dark:bg-slate-900" /></label><label className="text-xs font-bold">Mobile number<input required inputMode="numeric" maxLength={10} value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,"").slice(0,10))} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 dark:bg-slate-900" placeholder="10-digit mobile number" /></label><label className="text-xs font-bold">Assessment category<select required value={category} onChange={e=>setCategory(e.target.value)} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 dark:bg-slate-900">{categories.map(item=><option key={item}>{item}</option>)}</select></label><label className="text-xs font-bold">Offline payment type<select value={method} onChange={e=>setMethod(e.target.value)} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 dark:bg-slate-900">{methods.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label><label className="text-xs font-bold sm:col-span-2">Payment reference / receipt number<input required minLength={3} maxLength={120} value={reference} onChange={e=>setReference(e.target.value)} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 dark:bg-slate-900" placeholder="UPI UTR, bank reference, or school receipt number" /></label></div>
      <label className="mt-3 flex items-start gap-2 text-xs"><input type="checkbox" required checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} /><span>I confirm the school has received and verified this payment.</span></label>
      <button disabled={busy || !categories.length} className="btn-primary mt-4 px-4 py-2.5 text-xs font-bold disabled:opacity-50">{busy ? "Creating account…" : "Confirm payment & create account"}</button>
      {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}
      {created && <div role="status" className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/30"><p className="font-bold">Account created · Receipt {created.receiptNumber}</p><p className="mt-1 text-xs">Share this receipt with {created.studentName}. Login: mobile {created.phone}; permanent password:</p><code className="mt-2 block select-all text-lg font-black tracking-widest">{created.code}</code><p className="mt-1 text-xs">The receipt PDF includes the login details.</p><button type="button" onClick={()=>makeReceiptPdf(created)} className="btn-primary mt-3 px-4 py-2 text-xs font-bold">Download payment receipt PDF</button></div>}
    </form>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-wrap items-end justify-between gap-2"><div><p className="text-[10px] font-black uppercase tracking-[.16em] text-indigo-600">Offline payment records</p><h2 className="mt-1 text-lg font-extrabold">Offline student receipts</h2><p className="mt-1 text-xs text-slate-500">Latest receipt appears first. Download saved receipts again when needed.</p></div><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">{totalReceipts} receipts</span></div>
      {loadingReceipts ? <p className="py-5 text-xs text-slate-500">Loading receipts…</p> : receipts.length ? <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">{receipts.map(row=><li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-bold"><span className="mr-2 inline-flex min-w-9 justify-center rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">{row.receiptNumber}</span>{row.studentName} <span className="font-normal text-slate-500">· {row.category}</span></p><p className="mt-1 text-xs text-slate-500">{row.phone} · {new Date(row.confirmedAt).toLocaleDateString("en-IN")} · ₹{(row.amountPaise/100).toLocaleString("en-IN")}{!row.canDownload ? " · Original login code was not saved for re-download" : ""}</p></div><button type="button" disabled={!!downloading || !row.canDownload} onClick={()=>void redownload(row)} className="btn-primary px-3 py-2 text-xs font-bold disabled:opacity-50">{downloading===row.id ? "Preparing PDF…" : row.canDownload ? "Download PDF" : "Unavailable"}</button></li>)}</ul> : <p className="py-5 text-xs text-slate-500">No offline student receipts yet.</p>}
    </section>
  </div>;
}
