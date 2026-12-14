import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RecommendationWizard } from "@/components/wizard/RecommendationWizard";
import { RESEARCH_LABEL } from "@/data/research";

export const metadata: Metadata = { title: "Find My Stack", description: "Find voice AI providers suited to your use case." };
export default function FindMyStackPage() {
  return <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
    <Link href="/#quiz" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to overview</Link>
    <header className="mb-10"><h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">Find Your Perfect Stack</h1><p className="max-w-2xl text-muted-foreground">Answer three questions for a recommendation based on {RESEARCH_LABEL} research.</p></header>
    <RecommendationWizard />
  </div>;
}
