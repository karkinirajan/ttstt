/**
 * Research metadata: the single place the "last researched" date and the
 * market-update cards live. The weekly research job edits this file (and
 * `providers.ts`); pages read from here instead of hardcoding dates.
 * Procedure: docs/05-weekly-research.md
 */

/** ISO date (YYYY-MM-DD) of the last research pass that verified the data. */
export const LAST_RESEARCHED = "2026-07-23";

/** One-line hero badge summarising the headline changes of the last pass. */
export const HEADLINE_CHANGES = "Alibaba tops the board · AssemblyAI Sync API · Gemini 3.1 Flash TTS";

export type MarketUpdateBadge = "NEW" | "MILESTONE" | "OPEN SOURCE" | "SHUTDOWN" | "PRICE CHANGE" | "DEPRECATION";

export interface MarketUpdate {
  badge: MarketUpdateBadge;
  title: string;
  body: string;
}

export const BADGE_CLASSES: Record<MarketUpdateBadge, string> = {
  NEW: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  MILESTONE: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  "OPEN SOURCE": "text-purple-400 bg-purple-500/10 border-purple-500/20",
  SHUTDOWN: "text-red-400 bg-red-500/10 border-red-500/20",
  "PRICE CHANGE": "text-amber-400 bg-amber-500/10 border-amber-500/20",
  DEPRECATION: "text-orange-400 bg-orange-500/10 border-orange-500/20",
};

/** Newest first. Keep at most 6; drop the oldest when adding. */
export const marketUpdates: MarketUpdate[] = [
  {
    badge: "NEW",
    title: "Alibaba tops the leaderboard",
    body: "Qwen-Audio-3.0-TTS-Plus takes #1 on the Artificial Analysis Speech Arena, ahead of Speechify Simba and Gemini 3.1 Flash TTS.",
  },
  {
    badge: "NEW",
    title: "AssemblyAI Sync API (Jul 14)",
    body: "One HTTP POST returns a finished Universal-3.5 Pro transcript in ~134ms median — no polling or WebSocket.",
  },
  {
    badge: "NEW",
    title: "Gemini 3.1 Flash TTS (Apr 15)",
    body: "Natural-language style control via 200+ audio tags, 70+ languages, SynthID watermarking on every output.",
  },
  {
    badge: "MILESTONE",
    title: "Deepgram — $1.3B",
    body: "$130M Series C (Jan 13) funds the OfOne acquisition; Flux Multilingual (Apr 29) adds sub-300ms turn detection.",
  },
  {
    badge: "OPEN SOURCE",
    title: "Chatterbox beats ElevenLabs",
    body: "Chatterbox-Turbo (MIT) preferred by 65.3% of evaluators vs. ElevenLabs' 24.5% in blind tests.",
  },
  {
    badge: "SHUTDOWN",
    title: "PlayHT — Discontinued",
    body: "Terminated Dec 31, 2025 after Meta acquisition; domain no longer resolves. Migrate to ElevenLabs or Chatterbox.",
  },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

function parseIso(iso: string): [number, number, number] {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) throw new Error(`research date must be YYYY-MM-DD, got "${iso}"`);
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) throw new Error(`invalid research date "${iso}"`);
  return [y, mo, d];
}

/** "2026-07-23" -> "July 2026". Throws on a malformed date so a bad edit fails tests and the build. */
export function researchMonthLabel(iso: string = LAST_RESEARCHED): string {
  const [y, mo] = parseIso(iso);
  return `${MONTHS[mo - 1]} ${y}`;
}

/** "2026-07-23" -> "Jul 23, 2026". */
export function researchDateLabel(iso: string = LAST_RESEARCHED): string {
  const [y, mo, d] = parseIso(iso);
  return `${MONTHS[mo - 1].slice(0, 3)} ${d}, ${y}`;
}

export const RESEARCH_LABEL = researchMonthLabel();
