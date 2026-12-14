import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "../src/app/api/playground/route";

function request(provider: string, model: string, key = "test-key") {
  const form = new FormData();
  form.set("provider", provider); form.set("model", model); form.set("key", key);
  form.set("file", new File(["audio"], "clip.wav", { type: "audio/wav" }));
  return new Request("http://localhost/api/playground", { method: "POST", body: form });
}
afterEach(() => vi.unstubAllGlobals());
describe("playground provider requests", () => {
  it("rejects unsupported models without making a provider request", async () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    expect((await POST(request("openai", "other"))).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("sends the selected OpenAI model and key to the transcription API", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ text: "Hello" })); vi.stubGlobal("fetch", fetch);
    const response = await POST(request("openai", "whisper-1"));
    expect(await response.json()).toMatchObject({ status: "completed", text: "Hello" });
    expect(fetch.mock.calls[0][0]).toBe("https://api.openai.com/v1/audio/transcriptions");
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer test-key");
    expect(fetch.mock.calls[0][1].body.get("model")).toBe("whisper-1");
  });
  it("sends Fourier 2B audio to Oruk with English selected", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ text: "Hello" })); vi.stubGlobal("fetch", fetch);
    const response = await POST(request("oruk-fourier-2b", "oruk-fourier-2b"));
    expect(await response.json()).toMatchObject({ status: "completed", text: "Hello" });
    expect(fetch.mock.calls[0][0]).toBe("https://speech-api.oruk.ai/v1/audio/transcriptions");
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer test-key");
    expect(fetch.mock.calls[0][1].body.get("model")).toBe("oruk-fourier-2b");
    expect(fetch.mock.calls[0][1].body.get("language")).toBe("en");
  });
  it("starts an AssemblyAI job using the selected model", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json({ upload_url: "https://upload.example/audio" })).mockResolvedValueOnce(Response.json({ id: "job-1", status: "queued" })); vi.stubGlobal("fetch", fetch);
    const response = await POST(request("assemblyai", "universal-2"));
    expect(await response.json()).toMatchObject({ id: "job-1", status: "queued" });
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toMatchObject({ speech_models: ["universal-2"], speaker_labels: true });
  });
});
