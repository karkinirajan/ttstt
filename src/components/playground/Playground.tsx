"use client";

import { useRef, useState } from "react";
import { SpeechPlayground } from "./SpeechPlayground";
import { providers as catalog } from "@/data/providers";
import { AudioLines, Check, Copy, Download, FileAudio, KeyRound, LoaderCircle, UploadCloud } from "lucide-react";

type Provider = "assemblyai" | "deepgram" | "openai" | "elevenlabs" | "oruk-fourier-2b";
const providers: { id: Provider; name: string; description: string; models: { id: string; name: string }[]; keyUrl: string }[] = [
  { id: "assemblyai", name: "AssemblyAI", description: "Speaker-labeled transcripts", models: [{ id: "universal-2", name: "Universal-2" }, { id: "universal-3-5-pro", name: "Universal-3.5 Pro" }], keyUrl: "https://www.assemblyai.com/dashboard" },
  { id: "deepgram", name: "Deepgram", description: "Fast transcription with diarization", models: [{ id: "nova-3", name: "Nova-3" }, { id: "nova-2", name: "Nova-2" }, { id: "enhanced", name: "Enhanced" }, { id: "base", name: "Base" }], keyUrl: "https://console.deepgram.com/" },
  { id: "oruk-fourier-2b", name: "Oruk", description: "Fourier 2B · English transcription", models: [{ id: "oruk-fourier-2b", name: "Fourier 2B" }], keyUrl: "https://oruk.ai/account/api-keys" },
  { id: "elevenlabs", name: "ElevenLabs", description: "Scribe transcription", models: [{ id: "scribe_v2", name: "Scribe v2" }], keyUrl: "https://elevenlabs.io/app/settings/api-keys" },
  { id: "openai", name: "OpenAI", description: "GPT-4o and Whisper models", models: [{ id: "gpt-4o-mini-transcribe", name: "GPT-4o mini Transcribe" }, { id: "gpt-4o-transcribe", name: "GPT-4o Transcribe" }, { id: "whisper-1", name: "Whisper-1" }], keyUrl: "https://platform.openai.com/api-keys" },
];
type Utterance = { speaker?: string | number; start?: number; text?: string; transcript?: string };
function formatTranscript(text: string, utterances?: Utterance[]) {
  if (!utterances?.length) return text;
  return utterances.map((u) => `Speaker ${u.speaker ?? "?"}: ${u.text || u.transcript || ""}`).join("\n\n");
}
const inputClass = "w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder:text-slate-600";

export function Playground() {
  const [mode, setMode] = useState<"stt" | "tts">("stt");
  const [selected, setSelected] = useState<Provider>("assemblyai");
  const [model, setModel] = useState("universal-2");
  const [keys, setKeys] = useState<Record<Provider, string>>({ assemblyai: "", deepgram: "", openai: "", elevenlabs: "", "oruk-fourier-2b": "" });
  const [language, setLanguage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [transcript, setTranscript] = useState("");
  const [copied, setCopied] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const provider = providers.find((p) => p.id === selected)!;

  async function run() {
    if (!file || !keys[selected]) { setError("Choose a file and enter an API key to start."); return; }
    if (file.size > 4 * 1024 * 1024) { setError("Choose a file no larger than 4 MB."); return; }
    setBusy(true); setError(""); setTranscript(""); setStatus("Uploading and transcribing…");
    const request = async (id?: string) => {
      const form = new FormData();
      form.set("provider", selected); form.set("model", model); form.set("key", keys[selected]); form.set("language", language);
      if (id) form.set("id", id); else form.set("file", file);
      const response = await fetch("/api/playground", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Transcription failed.");
      return data;
    };
    try {
      let result = await request();
      const id = result.id;
      for (let attempts = 0; id && result.status !== "completed" && attempts < 120; attempts++) {
        setStatus("Processing with AssemblyAI…");
        await new Promise((resolve) => setTimeout(resolve, 3000));
        result = await request(id);
      }
      if (result.status !== "completed") throw new Error("Transcription timed out. Please try a shorter clip.");
      setTranscript(formatTranscript(result.text || "", result.utterances) || "No speech was detected.");
      setStatus("");
    } catch (e) { setError(e instanceof Error ? e.message : "Transcription failed."); setStatus(""); }
    finally { setBusy(false); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([transcript], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = `${file?.name.replace(/\.[^.]+$/, "") || "transcript"}.txt`; link.click(); URL.revokeObjectURL(url);
  }
  return <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-3xl text-center mb-12">
      <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-300"><AudioLines className="h-4 w-4" /> Voice playground</div>
      <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">Put Speech Models to the Test.</h1>
      <p className="mt-4 text-base leading-7 text-muted-foreground">Bring your own API key to try speech recognition and speech generation models.</p>
    </div>
    <div className="mb-6 flex justify-center gap-2" role="group" aria-label="Playground mode">{([ ["stt", "Speech to text"], ["tts", "Text to speech"] ] as const).map(([id, label]) => <button key={id} type="button" onClick={() => setMode(id)} aria-pressed={mode === id} className={`rounded-xl px-5 py-2 text-sm font-semibold ${mode === id ? "bg-primary text-white" : "border border-white/10 text-muted-foreground"}`}>{label}</button>)}</div>
    {mode === "tts" ? <SpeechPlayground /> : <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="glass rounded-2xl p-5 sm:p-7" aria-labelledby="setup-title">
        <div className="mb-6"><p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">01 / Configure</p><h2 id="setup-title" className="mt-2 text-2xl">Set Up Your Test</h2></div>
        <fieldset disabled={busy} className="space-y-6 disabled:opacity-70">
          <div><p className="mb-3 text-sm font-semibold">Choose a provider</p><div className="grid gap-2 sm:grid-cols-3">{providers.map((p) => <button type="button" key={p.id} onClick={() => { setSelected(p.id); setModel(p.models[0].id); setLanguage(""); setError(""); }} aria-pressed={selected === p.id} className={`rounded-xl border p-4 text-left transition ${selected === p.id ? "border-indigo-400 bg-indigo-500/15" : "border-white/10 bg-white/[0.02] hover:border-white/30"}`}><span className="block text-sm font-semibold">{p.name}</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">{p.description}</span></button>)}</div></div>
          <div className="grid gap-4 sm:grid-cols-2"><label className="space-y-2 text-sm font-semibold"><span>Model</span><select value={model} onChange={(e) => setModel(e.target.value)} className={inputClass}>{provider.models.map((m) => <option value={m.id} key={m.id}>{m.name}</option>)}</select></label><label className="space-y-2 text-sm font-semibold"><span>Language <span className="font-normal text-muted-foreground">(optional)</span></span><input value={selected === "oruk-fourier-2b" ? "en" : language} disabled={selected === "oruk-fourier-2b"} onChange={(e) => setLanguage(e.target.value)} placeholder="Auto-detect, or e.g. en" className={inputClass} /></label></div>
          <div><label htmlFor="api-key" className="text-sm font-semibold flex items-center gap-2"><KeyRound className="h-4 w-4 text-indigo-300" /> {provider.name} API key</label><input id="api-key" type="password" autoComplete="off" value={keys[selected]} onChange={(e) => setKeys({ ...keys, [selected]: e.target.value })} placeholder="Paste your API key" className={`${inputClass} mt-2`} /><p className="mt-2 text-xs leading-5 text-muted-foreground">Held in this page’s memory and sent through TTSTT to {provider.name} for your request. <a className="text-indigo-300 underline underline-offset-2" href={provider.keyUrl} target="_blank" rel="noreferrer">Get an API key ↗</a></p></div>
          <div><p className="mb-2 text-sm font-semibold">Audio or video file</p><input ref={input} type="file" accept="audio/*,video/*,.mp3,.mp4,.m4a,.wav,.webm,.ogg,.flac" className="sr-only" id="audio-file" onChange={(e) => setFile(e.target.files?.[0] || null)} /><label htmlFor="audio-file" className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-indigo-400/30 bg-indigo-500/[0.04] px-4 py-7 text-center hover:bg-indigo-500/10"><UploadCloud className="mb-2 h-6 w-6 text-indigo-300" /><span className="text-sm font-semibold">{file ? file.name : "Choose a file"}</span><span className="mt-1 text-xs text-muted-foreground">Audio or video · up to 4 MB · provider format support varies</span></label></div>
          <button type="button" onClick={run} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primary/90 disabled:opacity-60">{busy ? <><LoaderCircle className="h-4 w-4 animate-spin" /> {status}</> : <><AudioLines className="h-4 w-4" /> Transcribe audio</>}</button>
        </fieldset>
        {error && <p role="alert" className="mt-4 rounded-lg border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      </section>
      <section className="glass flex min-h-[440px] flex-col rounded-2xl p-5 sm:p-7" aria-labelledby="result-title"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">02 / Results</p><h2 id="result-title" className="mt-2 text-2xl">Your Transcript</h2></div>{transcript && <div className="flex gap-2"><button type="button" onClick={async () => { await navigator.clipboard.writeText(transcript); setCopied(true); }} className="rounded-lg border border-white/10 p-2 text-muted-foreground hover:text-white" aria-label="Copy transcript">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</button><button type="button" onClick={download} className="rounded-lg border border-white/10 p-2 text-muted-foreground hover:text-white" aria-label="Download transcript"><Download className="h-4 w-4" /></button></div>}</div><div aria-live="polite" className="mt-6 flex flex-1 flex-col rounded-xl border border-white/5 bg-slate-950/40 p-5">{transcript ? <p className="whitespace-pre-wrap text-sm leading-7 text-slate-200">{transcript}</p> : <div className="m-auto text-center"><FileAudio className="mx-auto h-9 w-9 text-slate-600" /><p className="mt-4 text-sm font-semibold text-slate-300">{busy ? status : "Your transcript will appear here"}</p><p className="mt-1 text-xs text-muted-foreground">Select a model and upload a short clip to begin.</p></div>}</div></section>
    </div>}
    <section className="glass mt-8 rounded-2xl p-6"><h2 className="text-xl">Provider Coverage</h2><p className="mt-2 text-sm text-muted-foreground">The catalog includes hosted APIs, self-hosted models and services with special access requirements. Availability below refers to this playground.</p><div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{catalog.map(p => { const available = ["assemblyai", "deepgram", "openai", "elevenlabs", "inworld", "oruk-fourier-2b"].includes(p.id); return <div key={p.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/5 px-3 py-2 text-sm"><span>{p.name}</span><span className={`text-xs ${available ? "text-emerald-300" : "text-slate-400"}`}>{available ? "Selected models" : (p.status === "discontinued" || p.id === "hume") ? "Discontinued" : "Not integrated"}</span></div>; })}</div></section>
    <p className="mt-6 text-center text-xs leading-6 text-muted-foreground">Provider usage may incur charges. The original TranscribeX desktop app also offers local Whisper; it requires a local runtime and is not available in this web playground. <a href="https://github.com/karkinirajan/transcribeXplatform" target="_blank" rel="noreferrer" className="text-indigo-300 underline underline-offset-2">View TranscribeX</a></p>
  </div>;
}
