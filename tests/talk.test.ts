import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Line, samplesOf, type Talk } from "@/engine/line";
import { guestOf } from "@/lib/guests";
import { call, canTalk, type Asked } from "@/lib/talk";
import { mayTalk, TALKS_A_DAY } from "@/lib/limits";
import { WORLDS } from "@/lib/worlds";

const KEY = "voice-secret";
const asked: Asked = { book: "Dracula", read: "A coach climbed to the castle.", page: "The Count held up his lamp.", guest: { name: "Count Dracula", voice: "deep" }, lang: "hi-IN" };
const says = (content: string) => new Response(JSON.stringify({ choices: [{ message: { content } }] }));
const address = (url = "wss://sarvam.test/ws?sig=a%2Bb") => new Response(JSON.stringify({ url, reference_id: "r" }));
let fetchMock: ReturnType<typeof vi.fn>;
/** The model and the agents answer each in their own way, in whatever order they are asked. */
const answers = (chat: () => Response, line: () => Response = address) => fetchMock.mockImplementation(async (url: string) => (url.includes("/chat/") ? chat() : line()));
const lineCall = () => fetchMock.mock.calls.find(([url]) => url.includes("app-runtime"))!;

beforeEach(() => {
  vi.stubEnv("SARVAM_API_KEY", "key");
  vi.stubEnv("SARVAM_AGENTS_KEY", KEY);
  vi.stubEnv("SARVAM_AGENTS", "org-1/space/deep-1,bright-1");
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Talking to somebody in a book", () => {
  it("is offered only when the agents are set up", async () => {
    expect(canTalk()).toBe(true);
    vi.stubEnv("SARVAM_AGENTS", "org-1/space");
    expect(canTalk()).toBe(false);
    await expect(call(asked)).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("opens a line to the voice that suits them, and keeps the key", async () => {
    answers(() => says('{"name":"the Count","voice":"bright","first":"क्या तुम दीया देखते हो?"}'));
    const c = await call(asked);
    const [url, { headers }] = lineCall();
    expect(url).toBe("https://apps.sarvam.ai/api/app-runtime/orgs/org-1/workspaces/space/apps/deep-1/url?interaction_type=call");
    expect(headers["x-api-key"]).toBe(KEY);
    // The signed part of the address must come back as it was given.
    expect(c.address).toMatch(/^wss:\/\/sarvam\.test\/ws\?sig=a%2Bb&user_identifier=[\w-]{36}&/);
    expect(JSON.stringify(c)).not.toContain(KEY);
    expect(c.name).toBe("Count Dracula");
    expect(c.start).toEqual({ agent_variables: { who: "Count Dracula", book: "Dracula", read: asked.read, page: asked.page }, initial_language_name: "Hindi", initial_bot_message: "क्या तुम दीया देखते हो?" });
  });

  it("looks for somebody on the page of a book it does not know", async () => {
    answers(() => says('Here: {"name":"the tiger","voice":"bright","first":"Do you see me — here?"}'));
    const c = await call({ ...asked, guest: undefined });
    expect(c.name).toBe("the tiger");
    expect(c.start.initial_bot_message).toBe("Do you see me, here?");
    expect(lineCall()[0]).toContain("/apps/bright-1/");
  });

  it("goes on without first words, but not without a line", async () => {
    answers(() => new Response("{}", { status: 500 }));
    expect((await call(asked)).start.initial_bot_message).toBeUndefined();
    expect((await call({ ...asked, guest: undefined })).name).toBe("the book");
    answers(() => says("{}"), () => address("http://somewhere.else"));
    await expect(call(asked)).rejects.toMatchObject({ status: 502 });
    answers(() => says("{}"), () => new Response("", { status: 429 }));
    await expect(call(asked)).rejects.toMatchObject({ status: 429 });
  });

  it("ends for today after so many talks, and begins again tomorrow", () => {
    for (let i = 0; i < TALKS_A_DAY; i++) expect(mayTalk(i)).toBe(true);
    expect(mayTalk(1000)).toBe(false);
    expect(mayTalk(24 * 60 * 60_000 + 1000)).toBe(true);
  });

  it("has somebody in every chapter of the built-in books", () => {
    for (const w of WORLDS) for (const i of w.beats.keys()) expect(guestOf(w, i), `${w.id} ${i + 1}`).toBeDefined();
  });

  it("hears speech with or without the header of a file", () => {
    const pcm = Buffer.from(new Int16Array([0, 16384, -32768]).buffer);
    expect([...samplesOf(pcm.toString("base64"))]).toEqual([0, 0.5, -1]);
    const header = Buffer.alloc(44);
    header.write("RIFF");
    expect([...samplesOf(Buffer.concat([header, pcm]).toString("base64"))]).toEqual([0, 0.5, -1]);
    expect(samplesOf("").length).toBe(0);
  });
});

describe("The line to a voice agent", () => {
  const track = { stop: vi.fn() };
  const mic = { port: { onmessage: null as ((e: { data: Int16Array }) => void) | null } };
  let socket: undefined | { readyState: number; sent: { type: string; event_id?: number }[]; onopen(): void; onmessage(e: { data: string }): void; onclose(): void };
  const says = (type: string, more = {}) => socket!.onmessage({ data: JSON.stringify({ type, ...more }) });
  const talk = { onWords: vi.fn(), onSpeech: vi.fn(), onInterrupt: vi.fn(), onEnd: vi.fn() } satisfies Talk;
  const start = { agent_variables: { who: "the leaf" }, initial_language_name: "Tamil" };
  const open = async () => {
    const line = Line.open(async () => ({ address: "wss://sarvam.test", name: "the leaf", start }), talk);
    await vi.waitFor(() => expect(socket).toBeDefined());
    socket!.onopen();
    return { line };
  };

  beforeEach(() => {
    vi.clearAllMocks();
    [socket, mic.port.onmessage] = [undefined, null];
    vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [track] }) } });
    vi.stubGlobal("AudioContext", class {
      audioWorklet = { addModule: async () => {} };
      createMediaStreamSource = () => ({ connect: () => {} });
      close = async () => {};
    });
    vi.stubGlobal("AudioWorkletNode", class {
      port = mic.port;
    });
    vi.stubGlobal("WebSocket", class {
      readyState = 1;
      sent: { type: string }[] = [];
      constructor() {
        socket = this as unknown as typeof socket;
      }
      send = (m: string) => this.sent.push(JSON.parse(m));
      close = () => {};
    });
  });

  it("sends the reader’s voice before anybody has answered, because nobody answers without it", async () => {
    const { line } = await open();
    mic.port.onmessage!({ data: new Int16Array([1, 2]) });
    expect(socket!.sent.map((m) => m.type)).toEqual(["client.action.interaction_start", "client.media.audio_chunk"]);
    expect(socket!.sent[0]).toMatchObject(start);
    says("server.action.interaction_connected");
    expect((await line).call.name).toBe("the leaf");
  });

  it("passes on what is said, leaves out the silence between, and lets go of the microphone at the end", async () => {
    const { line } = await open();
    says("server.action.interaction_connected");
    await line;
    const sound = Buffer.from(new Int16Array([16384]).buffer).toString("base64");
    says("server.media.audio_chunk", { audio_base64: sound, sample_rate: 8000 });
    expect(talk.onSpeech).not.toHaveBeenCalled();
    says("server.media.audio_chunk", { audio_base64: sound, sample_rate: 22050 });
    expect(talk.onSpeech).toHaveBeenCalledWith(new Float32Array([0.5]), 22050);
    says("server.event.transcription", { role: "user", content: "Who are you?" });
    says("server.event.transcription", { role: "bot", content: "A leaf." });
    expect(talk.onWords.mock.calls).toEqual([["A leaf."]]);
    says("server.system.ping", { event_id: 7 });
    expect(socket!.sent.at(-1)).toMatchObject({ type: "client.system.pong", event_id: 7 });
    says("server.event.user_interrupt");
    expect(talk.onInterrupt).toHaveBeenCalledOnce();
    says("server.action.interaction_end");
    socket!.onclose();
    expect(talk.onEnd).toHaveBeenCalledOnce();
    expect(track.stop).toHaveBeenCalled();
  });

  it("gives up when the line is dead, and lets go of the microphone", async () => {
    const { line } = await open();
    const lost = expect(line).rejects.toThrow();
    socket!.onclose();
    await lost;
    expect(track.stop).toHaveBeenCalled();
  });
});
