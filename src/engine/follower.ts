import { reached } from "@/lib/follow";
import { FOLLOW } from "./ear";
import { Teller, type Told } from "./teller";

const TICK_MS = 120;
/** Sound louder than this is somebody reading, not the room. */
const VOICED = 0.06;
const STILL_READING_MS = 700;
/** The words on their way from Saaras: how far the painting may run ahead of what is known. */
const GUESS_WORDS = 8;

/**
 * Follows a reader down the page. Saaras says which words have been read, a second or two late.
 * In between, the reader's own pace carries the painting on, for as long as their voice does.
 */
export class Follower {
  /** Words read for certain, and when that was. */
  private sure = 0;
  private since = 0;
  /** Words a second. */
  private pace = 2.2;
  private shown = 0;
  private spoke = 0;
  private from: number[] = [];
  private timer: ReturnType<typeof setInterval> | undefined;

  private constructor(
    private page: string[],
    private onReach: (words: number) => void,
  ) {}
  private teller!: Teller;

  static async start(page: string[], at: number, on: { reach: (words: number) => void; level: (v: number) => void; limit: () => void }): Promise<Follower> {
    const f = new Follower(page, on.reach);
    f.sure = f.shown = at;
    f.teller = await Teller.start(
      {
        text: (_, piece, text, saidAt) => f.hear(piece, text, saidAt),
        level: (v) => {
          if (v > VOICED) f.spoke = performance.now();
          on.level(v);
        },
        limit: on.limit,
      },
      FOLLOW,
    );
    f.since = performance.now();
    f.timer = setInterval(() => f.tick(), TICK_MS);
    return f;
  }

  private hear(piece: number, text: string, saidAt: number) {
    this.from[piece] ??= this.sure;
    const at = reached(this.page, text, this.from[piece]);
    if (at <= this.sure) return;
    const seconds = (saidAt - this.since) / 1000;
    if (seconds > 0.8) this.pace += (Math.min(5, Math.max(1, (at - this.sure) / seconds)) - this.pace) * 0.4;
    this.sure = at;
    this.since = saidAt;
  }

  private tick() {
    const now = performance.now();
    const reading = now - this.spoke < STILL_READING_MS;
    const guess = reading ? Math.min(GUESS_WORDS, ((now - this.since) / 1000) * this.pace) : 0;
    const to = Math.min(this.page.length, Math.max(this.sure, Math.floor(this.sure + guess)));
    if (to <= this.shown) return;
    // The last words are only taken as read once they were really heard.
    this.shown = Math.min(to, Math.max(this.sure, this.page.length - 2));
    this.onReach(this.shown);
  }

  /** Stops listening. Hands over the recording, and how far the reader got. */
  async finish(): Promise<{ told: Told | null; at: number }> {
    clearInterval(this.timer);
    // A piece that never came back costs the recording, not the reading.
    const told = await this.teller.finish().catch(() => null);
    return { told, at: this.sure };
  }
  cancel() {
    clearInterval(this.timer);
    this.teller.cancel();
  }
}
