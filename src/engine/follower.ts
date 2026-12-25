import { ApiFailure } from "@/lib/client";
import { reached } from "@/lib/follow";
import { Pace } from "@/lib/pace";
import { FOLLOW } from "./ear";
import { Teller, type Told } from "./teller";

const TICK_MS = 120;
/** One lost piece is a hiccup. After this many in a row, the reader is told that nobody is listening. */
const PATIENCE = 3;

type On = { reach: (words: number) => void; level: (v: number) => void; limit: () => void; deaf: () => void };

/** Follows someone who reads aloud down the page, at their own pace. */
export class Follower {
  private pace: Pace;
  private from: number[] = [];
  private missed = 0;
  private timer: ReturnType<typeof setInterval> | undefined;
  private teller!: Teller;

  private constructor(
    private page: string[],
    at: number,
    pageEnds: number[],
    private on: On,
  ) {
    this.pace = new Pace(at, page.length, pageEnds);
  }

  static async start(page: string[], at: number, pageEnds: number[], on: On): Promise<Follower> {
    const f = new Follower(page, at, pageEnds, on);
    f.teller = await Teller.start(
      {
        text: (_, piece, text, saidAt) => f.hear(piece, text, saidAt),
        level: (v) => {
          f.pace.level(v, performance.now());
          on.level(v);
        },
        limit: on.limit,
        fail: (e) => f.miss(e),
      },
      FOLLOW,
    );
    f.timer = setInterval(() => on.reach(f.pace.step(performance.now())), TICK_MS);
    return f;
  }

  private hear(piece: number, text: string, saidAt: number) {
    this.missed = 0;
    this.from[piece] ??= this.pace.at;
    this.pace.heard(reached(this.page, text, this.from[piece]), saidAt);
  }
  private miss(e: unknown) {
    const lasting = e instanceof ApiFailure && ["resting", "offline"].includes(e.code);
    if (lasting || ++this.missed >= PATIENCE) this.on.deaf();
  }

  /** The reader points at a word: this far, and not from what was said before. */
  move(at: number) {
    this.pace.move(at, performance.now());
    this.from = this.from.map(() => at);
  }

  /** Stops listening. Hands over the recording, and how far the reader got. */
  async finish(): Promise<{ told: Told | null; at: number }> {
    clearInterval(this.timer);
    // A piece that never came back costs the recording, not the reading.
    const told = await this.teller.finish().catch(() => null);
    return { told, at: this.pace.at };
  }
  cancel() {
    clearInterval(this.timer);
    this.teller.cancel();
  }
}
