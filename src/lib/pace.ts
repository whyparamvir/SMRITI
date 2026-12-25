/** Sound louder than this, and than the room, is somebody reading. */
const VOICED = 0.05;
/** Speech is full of small gaps. A longer one is a pause. */
const GAP_MS = 220;
/** Seconds of voice that may be painted before they are understood. That is about how late the news arrives. */
const GUESS_S = 2.6;
/** Before anything is understood, the voice alone lets a few words go, at the speed of a careful reader. */
const [FIRST_WORDS, FIRST_SPEED, FIRST_S] = [3, 2.2, 0.15];
/** Someone whose voice falls at the foot of a page is heard up to here, and then goes quiet. */
const LOST_WORDS = 2;
const FINISHED_MS = 1200;

/**
 * Where a reader is on the page. What was heard is certain, but arrives a second or two late. In between,
 * the place moves on at the reader's own speed, only while their voice can be heard, and only a little.
 * The first words go as soon as somebody speaks, so that nobody has to wonder whether they are heard.
 */
export class Pace {
  private shown: number;
  /** Seconds of voice so far, and how many of them belong to the words that are certain. */
  private voice = 0;
  private known = 0;
  private log: [at: number, voice: number][] = [];
  /** Words in one second of voice, once two places on the page are known. */
  private speed: number | null = null;
  private met = false;
  private spoke = -Infinity;
  private last = 0;
  private room = Infinity;

  /** `walls` are the places where a page ends. */
  constructor(
    private sure: number,
    private total: number,
    private walls: number[],
  ) {
    this.shown = sure;
  }

  get at() {
    return this.sure;
  }

  /** How loud it is, many times a second. */
  level(v: number, now: number) {
    const passed = Math.min(0.25, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    // The hum of a room is learnt from its quietest moments. A microphone that is still waking up gives none.
    if (v > 0 || this.room < Infinity) this.room = Math.min(v, this.room + passed * 0.01);
    if (v > Math.max(VOICED, this.room * 2.5)) this.spoke = now;
    if (now - this.spoke < GAP_MS) this.voice += passed;
    this.log.push([now, this.voice]);
    if (this.log.length > 1200) this.log.splice(0, 600);
  }

  /** The reader had got to word `at` when they were last listened to, at `saidAt`. */
  heard(at: number, saidAt: number) {
    const voice = this.log.findLast(([t]) => t <= saidAt)?.[1] ?? this.voice;
    if (at > this.sure) {
      const spent = voice - this.known;
      if (spent > 0.6) {
        const speed = Math.min(6, (at - this.sure) / spent);
        this.speed = this.speed === null ? speed : this.speed + (speed - this.speed) * 0.5;
      }
      this.sure = at;
      this.met = true;
    }
    // Whatever was said until then has been accounted for, whether it was on the page or not.
    this.known = Math.max(this.known, voice);
  }

  /** The reader points at a word. */
  move(at: number, now: number) {
    this.sure = this.shown = at;
    this.known = this.voice;
    this.spoke = now;
  }

  /** How many words to show as read now. Called a few times a second. */
  step(now: number): number {
    const wall = this.walls.find((w) => w > this.sure) ?? this.total;
    if (this.met && wall - this.sure <= LOST_WORDS && now - this.spoke > FINISHED_MS) this.sure = wall;
    const unsure = this.voice - this.known;
    const guess = this.met ? Math.min(GUESS_S, unsure) * (this.speed ?? FIRST_SPEED) : Math.min(FIRST_WORDS, Math.max(0, unsure - FIRST_S) * FIRST_SPEED);
    const to = Math.max(this.sure, Math.min(wall - 1, Math.floor(this.sure + guess)));
    // Words leave the page one after another, never a whole line at once.
    if (to > this.shown) this.shown = Math.min(to, this.shown + Math.max(1, Math.ceil((to - this.shown) / 5)));
    return this.shown;
  }
}
