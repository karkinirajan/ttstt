"use client";
import { useEffect, useState } from "react";
import { AudioLines, LoaderCircle } from "lucide-react";

const options = [
  { id: "openai", name: "OpenAI", keyUrl: "https://platform.openai.com/api-keys", voice: "alloy", models: [["tts-1", "TTS Standard"], ["tts-1-hd", "TTS HD"], ["gpt-4o-mini-tts", "GPT-4o mini TTS"]] },
  { id: "elevenlabs", name: "ElevenLabs", keyUrl: "https://elevenlabs.io/app/settings/api-keys", voice: "JBFqnCBsd6RMkjVDRZzb", models: [["eleven_v3", "Eleven v3"], ["eleven_multilingual_v2", "Multilingual v2"], ["eleven_flash_v2_5", "Flash v2.5"]] },
  { id: "deepgram", name: "Deepgram", keyUrl: "https://console.deepgram.com/", voice: "asteria", models: [["aura-2-asteria-en", "Aura-2 Asteria (English)"], ["aura-2-thalia-en", "Aura-2 Thalia (English)"]] },
  { id: "inworld", name: "Inworld AI", keyUrl: "https://platform.inworld.ai/", voice: "Ashley", models: [["inworld-tts-1.5-max", "TTS-1.5 Max"], ["inworld-tts-1.5-mini", "TTS-1.5 Mini"], ["inworld-tts-2", "TTS-2"]] },
];
const field = "w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder:text-slate-600";
export function SpeechPlayground() {
  const [selected, setSelected] = useState(options[0].id);
  const [model, setModel] = useState(options[0].models[0][0]);
  const [voice, setVoice] = useState(options[0].voice);
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [text, setText] = useState("Hello! This is what my voice sounds like.");
  const [audio, setAudio] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const provider = options.find(p => p.id === selected)!;
  useEffect(() => () => { if (audio) URL.revokeObjectURL(audio); }, [audio]);
  async function run() {
    setError(""); setAudio(""); setBusy(true);
    try {
      const response = await fetch("/api/playground/speech", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ provider: selected, model, voice, key: keys[selected] || "", text }) });
      if (!response.ok) { const result = await response.json(); throw new Error(result.error || "Speech generation failed."); }
      setAudio(URL.createObjectURL(await response.blob()));
    } catch (e) { setError(e instanceof Error ? e.message : "Speech generation failed."); }
    finally { setBusy(false); }
  }
  return <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
    <section className="glass rounded-2xl p-5 sm:p-7"><p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">01 / Configure</p><h2 className="mt-2 text-2xl">Generate Speech</h2>
      <fieldset disabled={busy} className="mt-6 space-y-5 disabled:opacity-70">
        <div className="grid gap-4 sm:grid-cols-2"><label className="space-y-2 text-sm font-semibold"><span>Provider</span><select className={field} value={selected} onChange={e => { const p = options.find(o => o.id === e.target.value)!; setSelected(p.id); setModel(p.models[0][0]); setVoice(p.voice); setError(""); }} >{options.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select></label><label className="space-y-2 text-sm font-semibold"><span>Model</span><select className={field} value={model} onChange={e => setModel(e.target.value)}>{provider.models.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label></div>
        <label className="block space-y-2 text-sm font-semibold"><span>{provider.name} API key</span><input className={field} type="password" autoComplete="off" value={keys[selected] || ""} onChange={e => setKeys({ ...keys, [selected]: e.target.value })} placeholder="Paste your API key" /></label><p className="text-xs text-muted-foreground">Kept in page memory and sent through TTSTT to {provider.name}. <a href={provider.keyUrl} target="_blank" rel="noreferrer" className="text-indigo-300 underline">Get an API key ↗</a>{selected === "inworld" && " Use the Base64 key from the Inworld portal."}</p>
        {selected !== "deepgram" && <label className="block space-y-2 text-sm font-semibold"><span>Voice {selected === "elevenlabs" ? "ID" : "name"}</span><input className={field} value={voice} onChange={e => setVoice(e.target.value)} /></label>}
        <label className="block space-y-2 text-sm font-semibold"><span>Text to speak</span><textarea className={`${field} min-h-32 resize-y`} maxLength={2000} value={text} onChange={e => setText(e.target.value)} /><span className="block text-right text-xs font-normal text-muted-foreground">{text.length} / 2,000</span></label>
        <button type="button" onClick={run} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primary/90">{busy ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Generating…</> : <><AudioLines className="h-4 w-4" /> Generate speech</>}</button>
      </fieldset>{error && <p role="alert" className="mt-4 rounded-lg border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
    </section>
    <section className="glass flex min-h-[350px] flex-col rounded-2xl p-5 sm:p-7"><p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">02 / Results</p><h2 className="mt-2 text-2xl">Your Audio</h2><div aria-live="polite" className="mt-6 flex flex-1 items-center justify-center rounded-xl border border-white/5 bg-slate-950/40 p-5">{audio ? <div className="w-full space-y-4"><audio controls src={audio} className="w-full">Your browser does not support audio playback.</audio><a href={audio} download="speech.mp3" className="text-sm text-indigo-300 underline">Download audio</a></div> : <p className="text-center text-sm text-muted-foreground">Generated speech will appear here.</p>}</div></section>
  </div>;
}
