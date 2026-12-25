import { CAMERA, letterize, type Draw, type Room, type Sheet } from "../../paint";
import { across, down, fill, oval, trace, within, type G, type P } from "../tools";

/**
 * Where a passage takes place when it is not in the picture of its book. A room is painted in the pixels of the sheet, like
 * everything else: the page covers it up to x = 760, and people stand with their feet at about y = 1040.
 */
const [X, Y, W, H] = [640, -190, 1560, 1330];
/** Where the back wall usually ends. */
export const FLOOR = 812;

/** The coarse paint of the walls, and the finer paint of what stands before them. */
export type Walls = [Draw, Draw];
type Place = Partial<Pick<Room, "until" | "open" | "live">> & { color: string; bare?: boolean; z?: number };
const there =
  (draw: Draw, x = X, y = Y): Draw =>
  (g) => (g.translate(-x, -y), draw(g));

export const room = (s: Sheet, part: number, cue: string | number, { z = -3.5, ...o }: Place, walls: Walls | number) =>
  s.room(part, cue, o, typeof walls === "number" ? walls : () => {
    letterize(s, there(walls[0]), { x: X, y: Y, w: W, h: H, part, z, step: 13, size: 25, sway: 0.03 });
    // Few windows are so wide that anything but walls is seen at the edge
    letterize(s, there(walls[1], 700, -110), { x: 700, y: -110, w: 1400, h: 1230, part, z: z + 0.2, step: 7, size: 13.8, sway: 0.05, fine: true });
  });

/** A shaft whose walls run past us for ever: a piece as high as `high` is painted, and hung below itself again and again. */
export const shaft = (s: Sheet, part: number, cue: string | number, { seconds, high, ...o }: Place & { seconds: number; high: number }, wall: Draw) => {
  const z = -3.5;
  // What lies further back is painted larger, and so it has further to go.
  const live = (t: number): P => [0, -((t / seconds) % 1) * high * ((CAMERA - z) / CAMERA)];
  return s.room(part, cue, { ...o, live }, () => {
    const from = s.marks.length;
    letterize(s, there(wall, X, 0), { x: X, y: 0, w: W, h: high, part, z, step: 10, size: 21, fine: true });
    const piece = s.marks.slice(from);
    for (let y = Y - (Y % high) - high; y < Y + H + high; y += high) if (y) for (const m of piece) s.add({ ...m, y: m.y + y });
  });
};

/** A back wall between `l` and `r`, from `t` down to the floor at `b`, with the side walls, the ceiling and the floor running towards us. */
type Box = { l?: number; r?: number; t?: number; b?: number; wall: [string, string]; side: [string, string]; roof: [string, string]; floor: [string, string] };
export const box = (g: G, { l = 860, r = 1800, t = 40, b = FLOOR, wall, side, roof, floor }: Box) => {
  fill(g, down(g, -190, t, ...roof), `M${X} -190 H2200 L${r} ${t} H${l}Z`);
  fill(g, down(g, b, 1140, ...floor), `M${l} ${b} H${r} L2200 1140 H${X}Z`);
  fill(g, across(g, X, l, side[1], side[0]), `M${X} -190 L${l} ${t} V${b} L${X} 1140Z`);
  fill(g, across(g, r, 2200, side[0], side[1]), `M2200 -190 L${r} ${t} V${b} L2200 1140Z`);
  fill(g, down(g, t, b, ...wall), `M${l} ${t} H${r} V${b} H${l}Z`);
};
/** Courses of stone, each a little lighter or darker than its neighbours. */
export const stones = (g: G, x0: number, y0: number, x1: number, y1: number, light: string, dark: string, h = 58) => {
  for (let row = 0, y = y0; y < y1; row++, y += h)
    for (let x = x0 - (row % 2) * 60, i = 0; x < x1; i++) {
      const w = 92 + ((row * 37 + i * 53) % 5) * 17;
      const [a, b] = [Math.max(x0, x), Math.min(x1, x + w)];
      const tone = (row * 7 + i * 13) % 4;
      if (b > a + 8) {
        g.globalAlpha = tone === 0 ? 0.55 : tone === 1 ? 0.3 : 0;
        g.fillStyle = tone === 0 ? light : dark;
        g.fillRect(a, y, b - a - 7, Math.min(h, y1 - y) - 7);
        g.globalAlpha = 0.75;
        g.fillStyle = dark;
        g.fillRect(a, y + h - 8, b - a, 8);
        g.fillRect(b - 7, y, 7, h);
      }
      x += w;
    }
  g.globalAlpha = 1;
};
/** Boards that run away from us towards the back wall. */
export const boards = (g: G, color: string, from = 860, to = 1800, n = 10, b = FLOOR) => {
  for (let i = 0; i <= n; i++) {
    const x = from + ((to - from) * i) / n;
    trace(g, color, 5, `M${x} ${b} L${1330 + (x - 1330) * 1.9} 1140`);
  }
};
/** Light that a flame throws on a wall. */
export const glow = (g: G, x: number, y: number, r: number, color: string) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, color);
  q.addColorStop(1, `${color.slice(0, 7)}00`);
  g.fillStyle = q;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
};
export const candle = (g: G, x: number, y: number, h = 40) => {
  g.fillStyle = "#e8dcc0";
  g.fillRect(x - 6, y - h, 12, h);
  oval(g, x, y - h - 15, 9, 17, "#ff9a3c");
  oval(g, x, y - h - 12, 5, 10, "#fff3c4");
};
/** A pointed window in a thick wall. `sky` paints what is seen through it. */
export const pointed = (g: G, x: number, y: number, w: number, h: number, stone: string, sky: () => void, bars = true) => {
  const shape = (d: number) => `M${x - w / 2 - d} ${y + h + d} V${y + w * 0.55} C${x - w / 2 - d} ${y + w * 0.2 - d} ${x - w * 0.2} ${y - d} ${x} ${y - w * 0.28 - d} C${x + w * 0.2} ${y - d} ${x + w / 2 + d} ${y + w * 0.2 - d} ${x + w / 2 + d} ${y + w * 0.55} V${y + h + d}Z`;
  fill(g, stone, shape(24));
  within(g, shape(0), sky);
  if (!bars) return;
  trace(g, stone, 9, `M${x} ${y - w * 0.28} V${y + h}`, `M${x - w / 2} ${y + h * 0.45} H${x + w / 2}`);
};
export const snowfall = (g: G, x0: number, y0: number, x1: number, y1: number, n = 40) => {
  for (let i = 0; i < n; i++) oval(g, x0 + ((i * 97) % (x1 - x0)), y0 + ((i * 61) % (y1 - y0)), 4 + (i % 3), 4 + (i % 3), "#f4effa");
};

/** A floor of squares, light and dark in turn. */
export const chequers = (g: G, light: string, dark: string, b = FLOOR) => {
  const far = (r: number) => b + (1140 - b) * (r / 7) ** 1.5;
  const at = (c: number, y: number) => 1330 + c * 84 * (1 + (1.1 * (y - b)) / (1140 - b));
  for (let r = 0; r < 7; r++)
    for (let c = -9; c < 11; c++) {
      const [y0, y1] = [far(r), far(r + 1)];
      fill(g, (r + c) % 2 ? light : dark, `M${at(c, y0)} ${y0} H${at(c + 1, y0)} L${at(c + 1, y1)} ${y1} H${at(c, y1)}Z`);
    }
};
/** Cloth that hangs from `y0` down to `y1`, in folds. */
export const curtain = (g: G, x0: number, x1: number, y0: number, y1: number, light: string, dark: string) => {
  const n = Math.max(2, Math.round((x1 - x0) / 44));
  for (let i = 0; i < n; i++) {
    const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n];
    fill(g, across(g, a, b, dark, light, dark), `M${a} ${y0} H${b} V${y1 - 8} Q${(a + b) / 2} ${y1 + 14} ${a} ${y1 - 8}Z`);
  }
};
