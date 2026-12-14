import { NextResponse } from "next/server";

const models: Record<string, readonly string[]> = {
  openai: ["tts-1", "tts-1-hd", "gpt-4o-mini-tts"],
  elevenlabs: ["eleven_v3", "eleven_multilingual_v2", "eleven_flash_v2_5"],
  deepgram: ["aura-2-asteria-en", "aura-2-thalia-en"],
  inworld: ["inworld-tts-1.5-max", "inworld-tts-1.5-mini", "inworld-tts-2"],
};
const error = (message: string, status = 400) => NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  try {
    if (Number(request.headers.get("content-length")) > 16000) return error("Request is too large.", 413);
    const body = await request.json();
    const { provider, model, key, text, voice } = body;
    if (typeof provider !== "string" || !Object.hasOwn(models, provider) || typeof model !== "string" || !models[provider].includes(model)) return error("Choose a supported provider and model.");
    if (typeof key !== "string" || !key.trim() || key.length > 1024 || /[\r\n]/.test(key)) return error("Enter a valid API key.");
    if (typeof text !== "string" || !text.trim() || text.length > 2000) return error("Enter up to 2,000 characters of text.");
    if (typeof voice !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(voice)) return error("Enter a valid voice ID.");
    let url: string;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    let payload: object;
    switch (provider) {
      case "openai":
        url = "https://api.openai.com/v1/audio/speech"; headers.Authorization = `Bearer ${key.trim()}`;
        payload = { model, input: text, voice, response_format: "mp3" }; break;
      case "elevenlabs":
        url = `https://api.elevenlabs.io/v1/text-to-speech/${voice}`; headers["xi-api-key"] = key.trim();
        payload = { model_id: model, text }; break;
      case "deepgram":
        url = `https://api.deepgram.com/v1/speak?model=${encodeURIComponent(model)}&encoding=mp3`; headers.Authorization = `Token ${key.trim()}`;
        payload = { text }; break;
      default:
        url = "https://api.inworld.ai/tts/v1/voice"; headers.Authorization = `Basic ${key.trim()}`;
        payload = { text, modelId: model, voiceId: voice, audioConfig: { audioEncoding: "MP3" } };
    }
    const response = await fetch(url, { method: "POST", headers, body: JSON.stringify(payload), cache: "no-store" });
    if (!response.ok) return error(`Provider returned HTTP ${response.status}. Check the key, model access, and voice ID.`, 502);
    let audio: ArrayBuffer | Uint8Array;
    if (provider === "inworld") {
      const data = await response.json();
      if (typeof data.audioContent !== "string") return error("Provider did not return audio.", 502);
      audio = Uint8Array.from(atob(data.audioContent), c => c.charCodeAt(0));
    } else audio = await response.arrayBuffer();
    return new Response(audio as BodyInit, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch { return error("The request could not be completed. Check your connection and try again.", 502); }
}
