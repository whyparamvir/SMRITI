import type { World } from "@/lib/types";
import { letterize, ramp, SCENERY, Sheet, type Draw } from "../paint";
import { dust, rock, skyLetters } from "./tools";

export const pictures = new Map<string, HTMLCanvasElement>();
/** Scenes are painted in one go, so a drawing has to be opened before its world is. */
export async function openPicture(world: World): Promise<void> {
  if (!world.picture || pictures.has(world.id)) return;
  const image = new Image();
  image.src = world.picture;
  try {
    await image.decode();
    // Only the sheet itself is kept, a little inside its edges, without the table or the hands around it.
    const [x0, y0, x1, y1] = world.paper ?? [0, 0, 1, 1];
    const inset = x1 - x0 < 0.985 || y1 - y0 < 0.985 ? 0.012 : 0;
    const sheet = document.createElement("canvas");
    sheet.width = Math.round((x1 - x0 - inset * 2) * image.width);
    sheet.height = Math.round((y1 - y0 - inset * 2) * image.height);
    sheet.getContext("2d")!.drawImage(image, -(x0 + inset) * image.width, -(y0 + inset) * image.height);
    pictures.set(world.id, sheet);
  } catch {
    // The world is still told, with a plain sign in place of the drawing.
  }
}

type Ink = { w: number; h: number; on: Uint8Array; rgb: Uint8ClampedArray; paint: (keep: (x: number, y: number) => boolean) => Draw };
/**
 * Lifts the drawing off its paper. The paper is whatever is brightest nearby, so shadows
 * and lamplight in a photo do not count as ink.
 */
function liftInk(image: HTMLCanvasElement, w: number, h: number): Ink {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(image, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h);
  const d = px.data;
  const cell = 40;
  const cw = Math.ceil(w / cell);
  const ch = Math.ceil(h / cell);
  const brightest = Array.from({ length: cw * ch }, (_, n) => {
    const seen: [number, number][] = [];
    for (let y = (Math.floor(n / cw) * cell) | 0; y < Math.min(h, (Math.floor(n / cw) + 1) * cell); y += 4)
      for (let x = (n % cw) * cell; x < Math.min(w, ((n % cw) + 1) * cell); x += 4) {
        const i = (x + y * w) * 4;
        seen.push([Math.min(d[i], d[i + 1], d[i + 2]), i]);
      }
    const i = seen.sort((a, b) => b[0] - a[0])[Math.floor(seen.length * 0.12)][1];
    return [d[i], d[i + 1], d[i + 2]];
  });
  const paper = brightest.map((_, n) => {
    let best = brightest[n];
    for (let b = -3; b <= 3; b++)
      for (let a = -3; a <= 3; a++) {
        const [x, y] = [(n % cw) + a, Math.floor(n / cw) + b];
        const c = x >= 0 && y >= 0 && x < cw && y < ch ? brightest[x + y * cw] : best;
        if (Math.min(...c) > Math.min(...best)) best = c;
      }
    return best;
  });
  const ink = new Uint8Array(w * h);
  let inked = 0;
  for (let i = 0; i < w * h; i++) {
    const c = paper[Math.floor((i % w) / cell) + Math.floor(Math.floor(i / w) / cell) * cw];
    let far = 0;
    for (let k = 0; k < 3; k++) {
      const v = Math.min(1, d[i * 4 + k] / Math.max(60, c[k]));
      far = Math.max(far, 1 - v);
      d[i * 4 + k] = v * 255;
    }
    // A camera greys the crayons. This gives them their colour back.
    const grey = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3;
    for (let k = 0; k < 3; k++) d[i * 4 + k] = grey + (d[i * 4 + k] - grey) * 1.22;
    if (far > 0.15) ink[i] = 1;
    inked += ink[i];
  }
  // A sheet painted to its edges has no paper left to lift it from.
  if (inked > w * h * 0.75) ink.fill(1);
  return {
    w,
    h,
    on: ink,
    rgb: d,
    paint: (keep) => (to) => {
      const out = new ImageData(new Uint8ClampedArray(d), w, h);
      for (let i = 0; i < w * h; i++) out.data[i * 4 + 3] = ink[i] && keep(i % w, Math.floor(i / w)) ? 255 : 0;
      to.putImageData(out, 0, 0);
    },
  };
}

/** Finds each run of one crayon colour, and hands every pixel of it to one owner, so no box edge ever cuts a line of grass in two. */
function strokes(ink: Ink, ownerOf: (x: number, y: number, pad?: number) => number): Int8Array {
  const cell = 4;
  const [cw, ch] = [Math.ceil(ink.w / cell), Math.ceil(ink.h / cell)];
  const tone = new Float32Array(cw * ch * 4);
  for (let i = 0; i < ink.w * ink.h; i++) {
    if (!ink.on[i]) continue;
    const c = (Math.floor((i % ink.w) / cell) + Math.floor(Math.floor(i / ink.w) / cell) * cw) * 4;
    for (let k = 0; k < 3; k++) tone[c + k] += ink.rgb[i * 4 + k];
    tone[c + 3]++;
  }
  for (let c = 0; c < tone.length; c += 4) for (let k = 0; k < 3; k++) tone[c + k] /= tone[c + 3] || 1;
  const who = new Int8Array(cw * ch).fill(SCENERY);
  const seen = new Uint8Array(cw * ch);
  for (let from = 0; from < cw * ch; from++) {
    if (seen[from] || tone[from * 4 + 3] < 3) continue;
    const run = [from];
    const mean = [0, 1, 2].map((k) => tone[from * 4 + k]);
    seen[from] = 1;
    for (let n = 0; n < run.length; n++) {
      const [x, y] = [run[n] % cw, Math.floor(run[n] / cw)];
      for (let v = Math.max(0, y - 2); v <= Math.min(ch - 1, y + 2); v++)
        for (let u = Math.max(0, x - 2); u <= Math.min(cw - 1, x + 2); u++) {
          const c = u + v * cw;
          if (seen[c] || tone[c * 4 + 3] < 3 || Math.hypot(...mean.map((m, k) => tone[c * 4 + k] - m)) > 74) continue;
          seen[c] = 1;
          run.push(c);
          for (let k = 0; k < 3; k++) mean[k] += (tone[c * 4 + k] - mean[k]) / Math.min(run.length, 400);
        }
    }
    const votes = new Array<number>(SCENERY + 1).fill(0);
    let rim = 0;
    for (const c of run) {
      const [x, y] = [(c % cw) * cell, Math.floor(c / cw) * cell];
      votes[ownerOf(x, y)]++;
      if (x < 12 || y < 12 || x > ink.w - 16 || y > ink.h - 16) rim++;
    }
    let best = votes.indexOf(Math.max(...votes));
    // A short run between things, like the string of a kite, goes with the thing it reaches. Grass and sky stay.
    const across = run.map((c) => c % cw);
    if (best === SCENERY && Math.max(...across.slice(0, 9000)) - Math.min(...across.slice(0, 9000)) < cw * 0.45) {
      const reach = new Array<number>(SCENERY + 1).fill(0);
      for (const c of run) reach[ownerOf((c % cw) * cell, Math.floor(c / cw) * cell, 0.05)]++;
      reach[SCENERY] = 0;
      const to = reach.lastIndexOf(Math.max(...reach));
      if (reach[to] > 3) [best, votes[to]] = [to, run.length];
    }
    // A grey run along the rim is the edge of the paper, not the drawing.
    const edge = rim > run.length * 0.12 && Math.max(...mean) - Math.min(...mean) < 34;
    for (const c of run) who[c] = edge ? -1 : votes[best] > run.length * 0.6 ? best : SCENERY;
  }
  return Int8Array.from({ length: ink.w * ink.h }, (_, i) => who[Math.floor((i % ink.w) / cell) + Math.floor(Math.floor(i / ink.w) / cell) * cw]);
}

/** The reader's drawing on its sheet of paper. Each thing in it belongs to one memory; the rest stays as a hint. */
export function drawingScene(world: World, image: HTMLCanvasElement): Sheet {
  const s = new Sheet([...world.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  skyLetters(s, world.mood, -40, 1120);
  const fit = Math.min(1080 / image.width, 830 / image.height);
  const w = Math.round(image.width * fit);
  const h = Math.round(image.height * fit);
  const [left, top] = [1270 - w / 2, 536 - h / 2];
  const edge = 26;
  const sheet = ramp("#cdbc94", "#e2d7ba", "#e6dcc4", "#e9dfc9");
  // Two close layers make a calm, whole sheet. The writing in it only shows from near.
  for (const [z, gap, size] of [[-1.3, 11, 30], [-1.1, 14, 21]])
    for (let y = -edge; y < h + edge; y += gap)
      for (let x = -edge; x < w + edge; x += gap) {
        const rim = Math.min(x + edge, y + edge, w + edge - x, h + edge - y) / 60;
        if (rim < 0.16 && s.r() < 0.4) continue;
        s.add({ x: left + x + s.soft() * 4, y: top + y + s.soft() * 4, z, size: s.range(size * 0.9, size * 1.15), rot: s.soft() * 0.35, color: sheet(0.3 + Math.min(1, rim) * 0.5 + s.soft() * 0.1), part: SCENERY, sway: 0.04 });
      }
  const ink = liftInk(image, w, h);
  // A thing inside another, like a cat in a rocket, is the smaller box, and the smaller box wins.
  const [px0, py0, px1, py1] = world.paper ?? [0, 0, 1, 1];
  const onSheet = (b: number[]) => b.map((v, i) => (i % 2 ? (v - py0) / (py1 - py0) : (v - px0) / (px1 - px0)));
  const owner = (x: number, y: number, pad = 0.012) => {
    let who = SCENERY;
    let least = Infinity;
    world.beats.forEach((b, i) => {
      if (!b.box) return;
      const [x0, y0, x1, y1] = onSheet(b.box);
      const size = (x1 - x0) * (y1 - y0);
      if (size < least && x > (x0 - pad) * w && x < (x1 + pad) * w && y > (y0 - pad) * h && y < (y1 + pad) * h) [who, least] = [i, size];
    });
    return who;
  };
  // The rim of a photo often shows the edge of the paper. That is not part of the drawing.
  const rim = 0.03 * Math.min(w, h);
  const within = (x: number, y: number) => x > rim && y > rim && x < w - rim && y < h - rim;
  const owners = strokes(ink, owner);
  for (const part of [SCENERY, ...world.beats.keys()]) {
    if (part !== SCENERY) s.name(part, 0.1, { from: [0, 90], live: rock(3.6 + part * 0.3, 7, 6, 0.05, 0.02) });
    letterize(s, ink.paint((x, y) => owners[x + y * w] === part && (part !== SCENERY || within(x, y))), {
      x: left,
      y: top,
      w,
      h,
      part,
      z: part === SCENERY ? -0.5 : 0.3 + part * 0.05,
      step: 4.4,
      size: 11,
      sway: part === SCENERY ? 0.05 : 0.2,
      fine: true,
    });
  }
  return s;
}

/** The drawing itself hangs in the sky, on its paper. */
export function drawingEmblem(s: Sheet, part: number, image: HTMLCanvasElement) {
  const fit = Math.min(500 / image.width, 430 / image.height);
  const [iw, ih] = [Math.round(image.width * fit), Math.round(image.height * fit)];
  for (let y = -14; y < ih + 14; y += 11) for (let x = -14; x < iw + 14; x += 11) s.add({ x: 960 - iw / 2 + x + s.soft() * 4, y: 470 - ih / 2 + y + s.soft() * 4, z: -0.7, size: s.range(15, 20), rot: s.soft() * 0.3, color: ramp("#cbbf9f", "#f3ead4", "#fffaf0")(0.55 + s.soft() * 0.3), part });
  letterize(s, liftInk(image, iw, ih).paint(() => true), { x: 960 - iw / 2, y: 470 - ih / 2, w: iw, h: ih, part, z: 0, step: 3.8, size: 9.4, sway: 0.2, fine: true });
  dust(s, part, 120, 400);
}
