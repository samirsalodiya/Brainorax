import type { Metadata } from "next";
import { DemoAssessment } from "@/components/demo-assessment";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Try the 10-Question Demo | Brainorax",
  description: "Try ten general Brainorax questions in English or Hinglish. Choose your category before starting the full assessment.",
};

export default function DemoPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNav />
      <DemoAssessment />
      <SiteFooter />
    </div>
  );
}
