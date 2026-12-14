import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "../src/app/api/playground/speech/route";

function request(values: object) {
  return new Request("http://localhost/api/playground/speech", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ provider: "openai", model: "tts-1", key: "secret", text: "Hello", voice: "alloy", ...values }) });
}
afterEach(() => vi.unstubAllGlobals());
describe("speech playground", () => {
  it("rejects arbitrary model IDs before calling a provider", async () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    expect((await POST(request({ model: "invalid" }))).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("sends the chosen OpenAI model and returns audio", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response("audio")); vi.stubGlobal("fetch", fetch);
    const response = await POST(request({ model: "tts-1-hd" }));
    expect(response.headers.get("content-type")).toBe("audio/mpeg");
    expect(await response.text()).toBe("audio");
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({ model: "tts-1-hd", voice: "alloy", input: "Hello" });
  });
  it("decodes Inworld's base64 audio", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ audioContent: "YXVkaW8=" })); vi.stubGlobal("fetch", fetch);
    const response = await POST(request({ provider: "inworld", model: "inworld-tts-2", voice: "Ashley" }));
    expect(await response.text()).toBe("audio");
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Basic secret");
  });
});
