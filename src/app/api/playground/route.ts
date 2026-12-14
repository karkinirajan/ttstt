import { NextResponse } from "next/server";

const models: Record<string, string[]> = {
  openai: ["gpt-4o-mini-transcribe", "gpt-4o-transcribe", "whisper-1"],
  deepgram: ["nova-3", "nova-2", "enhanced", "base"],
  assemblyai: ["universal-2", "universal-3-5-pro"],
  elevenlabs: ["scribe_v2"],
  "oruk-fourier-2b": ["oruk-fourier-2b"],
};
const limit = 4 * 1024 * 1024;

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}
async function providerJson(response: Response) {
  if (!response.ok) throw new Error(`Provider returned HTTP ${response.status}. Check your key, model access and file format.`);
  return response.json();
}

export async function POST(request: Request) {
  try {
    if (Number(request.headers.get("content-length")) > limit + 65536) return fail("File exceeds the 4 MB limit.", 413);
    const form = await request.formData();
    const provider = String(form.get("provider") || "");
    const model = String(form.get("model") || "");
    const key = String(form.get("key") || "").trim();
    const language = String(form.get("language") || "").trim();
    const id = String(form.get("id") || "");
    if (!key || key.length > 1024 || /[\r\n]/.test(key)) return fail("Enter a valid API key.");
    if (!Object.hasOwn(models, provider) || !models[provider].includes(model)) return fail("Choose a supported provider and model.");
    if (language && !/^[a-zA-Z]{2,3}(-[a-zA-Z]{2,4})?$/.test(language)) return fail("Enter a language code such as en or leave it blank.");
    if (provider === "assemblyai" && id) {
      if (!/^[a-zA-Z0-9-]{1,100}$/.test(id)) return fail("Invalid transcript ID.");
      const data = await providerJson(await fetch(`https://api.assemblyai.com/v2/transcript/${id}`, { headers: { authorization: key }, cache: "no-store" }));
      if (data.status === "error") return fail("AssemblyAI could not transcribe this file. Check the file and model settings.", 422);
      return NextResponse.json({ status: data.status, text: data.text, utterances: data.utterances }, { headers: { "Cache-Control": "no-store" } });
    }
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return fail("Choose an audio or video file.");
    if (file.size > limit) return fail("File exceeds the 4 MB limit.", 413);
    if (provider === "openai" || provider === "oruk-fourier-2b") {
      const body = new FormData();
      body.set("file", file); body.set("model", model);
      if (provider === "oruk-fourier-2b") {
        if (language && language.toLowerCase() !== "en") return fail("Fourier 2B supports English only.");
        body.set("language", "en");
      } else if (language) body.set("language", language);
      const url = provider === "openai" ? "https://api.openai.com/v1/audio/transcriptions" : "https://speech-api.oruk.ai/v1/audio/transcriptions";
      const data = await providerJson(await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${key}` }, body, cache: "no-store" }));
      return NextResponse.json({ status: "completed", text: data.text }, { headers: { "Cache-Control": "no-store" } });
    }
    if (provider === "elevenlabs") {
      const body = new FormData();
      body.set("file", file); body.set("model_id", model); body.set("diarize", "true");
      if (language) body.set("language_code", language);
      const data = await providerJson(await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": key }, body, cache: "no-store" }));
      return NextResponse.json({ status: "completed", text: data.text }, { headers: { "Cache-Control": "no-store" } });
    }
    if (provider === "deepgram") {
      const params = new URLSearchParams({ model, smart_format: "true", diarize: "true", utterances: "true" });
      if (language) params.set("language", language);
      const data = await providerJson(await fetch(`https://api.deepgram.com/v1/listen?${params}`, { method: "POST", headers: { Authorization: `Token ${key}`, "Content-Type": file.type || "application/octet-stream" }, body: await file.arrayBuffer(), cache: "no-store" }));
      return NextResponse.json({ status: "completed", text: data.results?.channels?.[0]?.alternatives?.[0]?.transcript, utterances: data.results?.utterances }, { headers: { "Cache-Control": "no-store" } });
    }
    const upload = await providerJson(await fetch("https://api.assemblyai.com/v2/upload", { method: "POST", headers: { authorization: key, "content-type": "application/octet-stream" }, body: await file.arrayBuffer(), cache: "no-store" }));
    const data = await providerJson(await fetch("https://api.assemblyai.com/v2/transcript", { method: "POST", headers: { authorization: key, "content-type": "application/json" }, body: JSON.stringify({ audio_url: upload.upload_url, speech_models: [model], speaker_labels: true, ...(language ? { language_code: language } : { language_detection: true }) }), cache: "no-store" }));
    return NextResponse.json({ status: data.status, id: data.id }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error && /^Provider returned HTTP \d+\./.test(error.message) ? error.message : "The request could not be completed. Check your connection and try again.";
    return fail(message, 502);
  }
}
