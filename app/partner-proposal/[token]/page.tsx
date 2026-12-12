import { PartnerProposalView } from "@/components/partner-proposal-view";

export default async function PartnerProposalPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <div className="min-h-screen bg-slate-50"><PartnerProposalView token={token} /></div>;
}
