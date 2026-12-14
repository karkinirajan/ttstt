import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Leaderboard } from "@/components/leaderboard/Leaderboard";

export const metadata: Metadata = { title: "Leaderboard", description: "Compare voice AI providers by quality, speed, features and price." };
export default function LeaderboardPage() {
  return <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
    <Link href="/#leaderboard" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to overview</Link>
    <header className="mb-10"><h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">Provider Leaderboard</h1><p className="max-w-2xl text-muted-foreground">Compare quality, speed, features and price efficiency across active voice AI providers.</p></header>
    <Leaderboard />
  </div>;
}
