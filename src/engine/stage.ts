import * as THREE from "three";
import { isBook } from "@/lib/follow";
import type { Look } from "@/lib/covers";
import type { World } from "@/lib/types";
import { ATLAS_SIDE, GLYPH_COUNT, makeAtlas, type Fonts } from "./glyphs";
import { CAMERA, hex, PARTS, SCENERY, type Buffers } from "./paint";
import { asideY, BLANK, driftOf, skyScene, worldScene, type Emblem } from "./scenes";
import { MOODS } from "./scenes/tools";
import { blurFragment, CELL, finalFragment, INK_LEVELS, LATTICE, lattice, letterFragment, letterVertex, paperFragment, skyFragment, skyVertex } from "./shaders";

type Ease = (t: number) => number;
const outCubic: Ease = (t) => 1 - Math.pow(1 - t, 3);
const inOut: Ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const inQuad: Ease = (t) => t * t;
/** Hangs back, then rushes. */
const rush: Ease = (t) => t * t * t * t;
const linear: Ease = (t) => t;
/** Answers at once, then crosses the middle slowly, so a painting drains into paper instead of blinking to it. */
const drain: Ease = (t) => (t < 0.18 ? t * 2 : t < 0.82 ? 0.36 + (t - 0.18) * 0.53 : 0.7 + (t - 0.82) * 1.67);

type Tween = { t: number; time: number; delay: number; ease: Ease; from: number; to: number; get: () => number; set: (v: number) => void; done: () => void; began: boolean };
export type Cue = "lift" | "hush" | "land" | "crumble" | "break" | "mend" | "alive";

/**
 * Where the ink of each glyph lies in its cell, so its quad can be cut to fit. Smaller mip levels
 * blur the ink outwards, so every level is measured: a row per level, with left, right, bottom, top.
 */
function inkBoxes(canvas: HTMLCanvasElement) {
  const side = canvas.width;
  const px = canvas.getContext("2d")!.getImageData(0, 0, side, side).data;
  const out = new Uint8Array(GLYPH_COUNT * INK_LEVELS * 4);
  /** Below this the letter shader draws nothing. */
  const faint = 0.1 * 255;
  // First point, from 0 to 1, at which a line of texels blends up to visible ink.
  const start = (line: Float32Array, n: number, back: boolean) => {
    const at = (i: number) => line[back ? n - 1 - i : i];
    let i = 0;
    while (i < n && at(i) < faint) i++;
    return i === 0 ? 0 : i === n ? 1 : (i - 0.5 + (faint - at(i - 1)) / (at(i) - at(i - 1))) / n;
  };
  for (let glyph = 0; glyph < GLYPH_COUNT; glyph++) {
    const from = ((glyph % ATLAS_SIDE) + Math.floor(glyph / ATLAS_SIDE) * side) * CELL;
    let ink = new Float32Array(CELL * CELL);
    for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) ink[x + y * CELL] = px[(from + x + y * side) * 4 + 3];
    let [left, right, bottom, top] = [1, 0, 1, 0];
    for (let level = 0, n = CELL; level <= INK_LEVELS; level++, n >>= 1) {
      const across = new Float32Array(n);
      const down = new Float32Array(n);
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const a = ink[x + y * n];
          if (a > across[x]) across[x] = a;
          if (a > down[y]) down[y] = a;
        }
      left = Math.min(left, start(across, n, false));
      right = Math.max(right, 1 - start(across, n, true));
      top = Math.max(top, 1 - start(down, n, false));
      bottom = Math.min(bottom, start(down, n, true));
      // Two neighbouring levels are blended, so each row must hold the next one too.
      if (level) out.set([Math.floor(left * 255), Math.ceil(right * 255), Math.floor(bottom * 255), Math.ceil(top * 255)], (glyph + (level - 1) * GLYPH_COUNT) * 4);
      const half = new Float32Array((n >> 1) ** 2);
      for (let y = 0; y < n >> 1; y++)
        for (let x = 0; x < n >> 1; x++) {
          const i = x * 2 + y * 2 * n;
          half[x + y * (n >> 1)] = (ink[i] + ink[i + 1] + ink[i + n] + ink[i + n + 1]) / 4;
        }
      ink = half;
    }
  }
  const t = new THREE.DataTexture(out, GLYPH_COUNT, INK_LEVELS);
  t.needsUpdate = true;
  return t;
}

/** How much of the empty book is there before a word is written. */
const WAITING = 0.45;
/** From 1, just remembered, to 0, due. A world that was never read has none, and nothing to lose. */
type Vitality = number | undefined;
const fading = (v: Vitality = 1) => ({ light: 0.1 + 0.9 * v, gone: 0.42 * (1 - v) ** 1.5 });

/** Where a globe hangs, beside words, and its size. */
const GLOBE_AT = [3.1, 0.1, 0, 0.98];
/** Behind the menu, the painting is this much smaller, in the upper right corner. */
const FEATURED = 0.76;
/** The piece of the sheet that becomes a cover, in its pixels, and the size of the cover itself. A book's picture starts further right. */
const crop = (w: World) => ({ x: isBook(w) ? 662 : 620, y: isBook(w) ? 86 : 52, w: 1300, h: 975 });
const COVER = { w: 960, h: 720 };


/** A uniform's value that can be changed without touching the one in use. */
const spare = (v: unknown): unknown => (Array.isArray(v) ? v.map(spare) : v instanceof THREE.Texture ? v : ((v as { clone?: () => unknown } | null)?.clone?.() ?? v));

/** Draws one world at a time and moves it between its states. Knows nothing about React or Sarvam. */
export class Stage {
  private renderer: THREE.WebGLRenderer;
  private camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  private back = new THREE.Scene();
  private front = new THREE.Scene();
  private quad = new THREE.Scene();
  private flat = new THREE.Camera();
  private tweens: Tween[] = [];
  private raf = 0;
  private last = 0;
  private voice = 0;
  private voiceTarget = 0;
  private pointer = { x: 0, y: 0 };
  private look = { x: 0, y: 0 };
  private dolly = 0;
  /** Which part the camera leans towards, and how far it has leant. */
  private near: number | undefined;
  private lean = { x: 0, y: 0, z: 0 };
  private glow = 1;
  /** Changes with every new scene. What was still moving in the old one must not touch the new one. */
  private scene = 0;
  /** Where the reader's hand passes over the letters, and how strongly it stirs them. */
  private hand = { x: 0, y: 0, toX: 0, toY: 0, pull: 0, way: 0 };
  private lift = 0;
  /** How the parts of this world move by themselves. */
  private drift: ReturnType<typeof driftOf>;
  private pace = 1;
  private ratio: number;
  /** The sharpest this screen can show, and how many steps below that we are. */
  private full: number;
  private quality = 0;
  private frames: number[] = [];
  /** Milliseconds per frame that still pass as smooth enough to leave the quality alone. */
  private bearable = 1000 / 34;
  /** Pace just before quality was last lowered, to see whether that helped. */
  private before = 0;
  private smooth = false;
  private raised = false;
  private direction = new Array<number>(PARTS).fill(1);
  private centers: Buffers["centers"] = [];
  private mesh: THREE.Mesh | null = null;
  private targets: THREE.WebGLRenderTarget[] = [];
  private letters: THREE.RawShaderMaterial;
  private sky: THREE.RawShaderMaterial;
  private paper: THREE.RawShaderMaterial;
  private blur: THREE.RawShaderMaterial;
  private final: THREE.RawShaderMaterial;
  private noise: THREE.DataTexture;
  private screen: THREE.Mesh;
  private cache = new Map<string, Buffers>();
  /** The noise of the paper has to be drawn again. */
  private stale = true;
  private disposed = false;
  /** How bright each part is, before its world moves it. */
  private lights = new Array<number>(PARTS).fill(1);
  /** The world whose painting hangs behind the menu. */
  private featured = "";
  /** Globes hang where they were put. Worlds lie on the sheet. */
  private globes = false;
  private calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  onCue: (cue: Cue) => void = () => {};

  private constructor(
    private canvas: HTMLCanvasElement,
    atlas: THREE.Texture,
  ) {
    THREE.ColorManagement.enabled = false;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", alpha: false });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.autoClear = false;
    this.ratio = this.full = Math.min(devicePixelRatio || 1, 1.5);
    const vec4s = () => Array.from({ length: PARTS }, () => new THREE.Vector4());
    // One byte per texel instead of four: the letters then fit in the texture cache, which halves their cost.
    atlas.format = THREE.RedFormat;
    atlas.premultiplyAlpha = true;
    this.noise = new THREE.DataTexture(lattice(), LATTICE, LATTICE, THREE.RedFormat);
    this.noise.wrapS = this.noise.wrapT = THREE.RepeatWrapping;
    this.noise.minFilter = this.noise.magFilter = THREE.LinearFilter;
    this.noise.needsUpdate = true;
    const shared = { uLattice: { value: this.noise }, uTime: { value: 0 }, uPaint: { value: 0 }, uClear: { value: 0 }, uFrame: { value: new THREE.Vector3(0, 0, 1) }, uMargin: { value: new THREE.Vector3() }, uHurt: { value: 0 }, uWash: { value: vec4s() }, uAspect: { value: 1.78 } };
    const raw = (vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
      new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.letters = raw(letterVertex, letterFragment, {
      ...shared,
      uAtlas: { value: atlas },
      uInkBox: { value: inkBoxes(atlas.image as HTMLCanvasElement) },
      uHeight: { value: 1 },
      uVoice: { value: 0 },
      uKeep: { value: 1 },
      uFade: { value: 0 },
      uParts: { value: vec4s() },
      uPlace: { value: vec4s().map((v) => v.set(0, 0, 0, 1)) },
      uPhase: { value: new Array(PARTS).fill(0) },
      uBrush: { value: 0 },
      uHand: { value: new THREE.Vector4() },
      uCalm: { value: this.calm ? 1 : 0 },
      uInk: { value: new Array(PARTS).fill(1) },
      uVital: { value: new Array(PARTS).fill(1) },
      uPage: { value: new THREE.Vector4(-6.4, 0.2, 5, 3) },
    });
    Object.assign(this.letters, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    this.sky = raw(skyVertex, skyFragment, { ...shared, uPaper: { value: null }, uVoid: { value: 1 }, uShift: { value: new THREE.Vector2() }, uSky: { value: MOODS.dusk.sky.map((c) => new THREE.Vector3(...hex(c))) }, uGround: { value: MOODS.dusk.ground.map((c) => new THREE.Vector3(...hex(c))) }, uHorizon: { value: -2.7 } });
    this.paper = raw(skyVertex, paperFragment, shared);
    this.blur = raw(skyVertex, blurFragment, { uMap: { value: null }, uStep: { value: new THREE.Vector2() }, uBright: { value: 0 } });
    this.final = raw(skyVertex, finalFragment, { ...shared, uMap: { value: null }, uBlur: { value: null }, uBloom: { value: 0.5 }, uRead: { value: 0 }, uSize: { value: new THREE.Vector2() } });
    const plane = new THREE.PlaneGeometry(2, 2);
    const add = (scene: THREE.Scene, m: THREE.Material) => {
      const mesh = new THREE.Mesh(plane, m);
      mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    };
    add(this.back, this.sky);
    this.screen = add(this.quad, this.final);
    // three.js brings everything back after a lost graphics context, except what was drawn into textures.
    canvas.addEventListener("webglcontextrestored", () => (this.stale = true));
    addEventListener("resize", this.resize);
    addEventListener("pointermove", this.move);
    this.resize();
    this.raf = requestAnimationFrame(this.frame);
  }

  static async create(canvas: HTMLCanvasElement, fonts: Fonts) {
    return new Stage(canvas, await makeAtlas(fonts));
  }

  dispose() {
    this.disposed = true;
    this.scene++;
    cancelAnimationFrame(this.raf);
    removeEventListener("resize", this.resize);
    removeEventListener("pointermove", this.move);
    this.targets.forEach((t) => t.dispose());
    this.mesh?.geometry.dispose();
    [this.noise, this.u.uAtlas.value, this.u.uInkBox.value].forEach((t: THREE.Texture) => t.dispose());
    this.renderer.dispose();
  }

  // ---- what the app can ask for ----

  /** Hangs globes beside words: the sign of a world, or the empty book. */
  private async hang(emblems: Emblem[], lights: number[], gone = 0) {
    const scene = await this.clear(0.65);
    if (scene === null) return false;
    this.load(`sky:${emblems.map((w) => w.id).join()}`, () => skyScene(emblems));
    this.globes = true;
    for (let i = 0; i < PARTS; i++) {
      this.part(i).set(1, i === SCENERY ? 0 : gone, 0, 0);
      this.u.uInk.value[i] = 0;
      this.lights[i] = lights[i] ?? 1;
      (this.u.uPlace.value[i] as THREE.Vector4).fromArray(i === SCENERY ? [0, 0, 0, 1] : GLOBE_AT);
    }
    this.sky.uniforms.uVoid.value = 1;
    this.dolly = -2.5;
    this.to(() => this.dolly, (v) => (this.dolly = v), 0, 2.6, outCubic);
    return true;
  }
  async showGlobe(world: Emblem, v?: Vitality) {
    const { light, gone } = fading(v);
    if (!(await this.hang([world], [light], gone))) return;
    // There is enough to see, and to press, well before the last star is out.
    void this.fade(1, 1.4);
    await this.wait(0.45);
  }

  /** An empty book waits beside whoever is making a world. A second one, still unwritten, lies over it. */
  async showMaking() {
    if (!(await this.hang([BLANK, BLANK], [WAITING]))) return;
    this.part(1).x = 0;
    void this.fade(1, 1.4);
    await this.wait(0.45);
  }
  /** The book warms as its story grows, from 0 to 1. */
  warm(story: number) {
    this.to(() => this.lights[0], (v) => (this.lights[0] = v), WAITING + (1 - WAITING) * story, 0.5, outCubic);
  }
  /** The letters of the reader's own sentences stream across, and write the book. */
  gather(from: DOMRect) {
    this.setPage(from);
    const place = this.u.uPlace.value[1] as THREE.Vector4;
    const page = this.u.uPage.value as THREE.Vector4;
    page.set((page.x - place.x) / place.w, (page.y - place.y) / place.w, page.z / place.w, page.w / place.w);
    this.part(1).x = 0;
    void this.build(1);
  }

  /** Night falls on whatever is there, so that paper never turns dark in one blink. Resolves to nothing if something newer came. */
  private async clear(time: number): Promise<number | null> {
    const scene = ++this.scene;
    this.featured = "";
    if (this.mesh) {
      const [night, read] = [this.sky.uniforms.uVoid, this.final.uniforms.uRead];
      this.to(() => night.value, (v) => (night.value = v), 1, time, inOut);
      this.to(() => read.value, (v) => (read.value = v), 0, time, linear);
      await this.fade(0, time);
      if (scene !== this.scene) return null;
    }
    this.glow = 1;
    this.reset();
    this.final.uniforms.uRead.value = 0;
    return scene;
  }

  /** The finished painting of a world, alive behind the menu. It pales as the world is forgotten. */
  async feature(world: World, v?: Vitality) {
    if (this.featured === world.id) return this.setVital(v);
    if ((await this.clear(0.4)) === null) return;
    this.featured = world.id;
    this.load(`world:${world.id}`, () => worldScene(world));
    this.ground(world);
    this.drift = this.calm ? undefined : driftOf(world);
    this.glow = isBook(world) || world.picture ? 0.6 : 1;
    const { light, gone } = fading(v);
    for (let i = 0; i < PARTS; i++) {
      this.part(i).set(1, i === SCENERY ? 0 : gone, 0, 0);
      this.u.uInk.value[i] = 0;
      this.lights[i] = light;
    }
    this.u.uPaint.value = 1;
    this.lay(FEATURED);
    this.dolly = -1.2;
    this.to(() => this.dolly, (v) => (this.dolly = v), 0, 2.4, outCubic);
    this.to(() => this.sky.uniforms.uVoid.value, (v) => (this.sky.uniforms.uVoid.value = v), 0, 1.1, inOut);
    void this.fade(1, 1);
    await this.wait(0.35);
  }
  /** Lays the sheet over the whole screen, or smaller, in its upper right corner. */
  private lay(size: number) {
    const high = 5.4 * Math.max(1, 1.7778 / (innerWidth / innerHeight));
    this.u.uFrame.value.set(((high * innerWidth) / innerHeight) * (1 - size), high * (1 - size), size);
  }

  /** The painting behind the menu fades or brightens. */
  setVital(v: Vitality) {
    if (!this.featured) return;
    const { light, gone } = fading(v);
    for (let i = 0; i < PARTS; i++) {
      const p = this.part(i);
      this.to(() => this.lights[i], (x) => (this.lights[i] = x), light, 0.5, outCubic);
      if (i !== SCENERY) this.to(() => p.y, (x) => (p.y = x), gone, 0.5, outCubic);
    }
  }

  /** Paints a cover, out of sight: the finished picture, and where in it each part is. */
  async cover(world: World): Promise<{ picture: Blob; looks: Look[] }> {
    const { centers, ...b } = worldScene(world);
    const cut = crop(world);
    const uniforms = [...new Set([this.letters, this.sky, this.final, this.blur].flatMap((m) => Object.values(m.uniforms)))];
    const inUse = uniforms.map((u) => u.value);
    uniforms.forEach((u) => (u.value = spare(u.value)));
    const target = (w: number, h: number) => new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
    const [w, h] = [COVER.w, COVER.h];
    const targets = [target(w, h), target(w >> 2, h >> 2), target(w >> 2, h >> 2), target(w, h)];
    const front = new THREE.Scene();
    const mesh = this.weave(b);
    front.add(mesh);
    const camera = new THREE.PerspectiveCamera((Math.atan(5.4 / CAMERA) * 360) / Math.PI, w / h, 0.1, 100);
    camera.position.z = CAMERA;
    camera.updateMatrixWorld();
    const pixels = new Uint8Array(w * h * 4);
    try {
      const k = 1080 / cut.h;
      const [x, y] = [(960 - cut.x - cut.w / 2) * 0.01 * k, (cut.y + cut.h / 2 - 540) * 0.01 * k];
      this.ground(world);
      for (let i = 0; i < PARTS; i++) {
        this.part(i).set(1, 0, 0, 0);
        this.u.uInk.value[i] = 0;
        this.u.uVital.value[i] = 1;
        (this.u.uPlace.value[i] as THREE.Vector4).set(x, y, 0, k);
      }
      for (const [name, value] of [["uKeep", 1], ["uFade", 1], ["uPaint", 1], ["uClear", 0], ["uBrush", 0], ["uVoice", 0], ["uHeight", h], ["uAspect", w / h], ["uHurt", 0]] as const) this.u[name].value = value;
      this.u.uHand.value.set(0, 0, 0, 0);
      this.u.uFrame.value.set(x, y, k);
      this.sky.uniforms.uVoid.value = 0;
      this.sky.uniforms.uShift.value.set(0, 0);
      this.final.uniforms.uRead.value = 0;
      this.final.uniforms.uSize.value.set(w, h);
      this.draw(front, camera, targets, targets[3], isBook(world) || world.picture ? 0.6 : 1);
      this.renderer.readRenderTargetPixels(targets[3], 0, 0, w, h, pixels);
    } finally {
      uniforms.forEach((u, i) => (u.value = inUse[i]));
      mesh.geometry.dispose();
      targets.forEach((t) => t.dispose());
      this.renderer.setRenderTarget(null);
    }
    const canvas = new OffscreenCanvas(w, h);
    const image = new ImageData(w, h);
    // The graphics card starts at the bottom.
    for (let row = 0; row < h; row++) image.data.set(pixels.subarray((h - 1 - row) * w * 4, (h - row) * w * 4), row * w * 4);
    for (let i = 3; i < image.data.length; i += 4) image.data[i] = 255;
    canvas.getContext("2d")!.putImageData(image, 0, 0);
    const looks = world.beats.map((_, i): Look => {
      const c = centers[i];
      return [(c.x - cut.x) / cut.w, (c.y - cut.y) / cut.h, Math.min(0.62, Math.max(0.3, (c.spread * 3.4) / cut.w))].map((n) => +n.toFixed(3)) as Look;
    });
    return { picture: await canvas.convertToBlob({ type: "image/webp", quality: 0.72 }), looks };
  }

  private ground(world: World) {
    const mood = MOODS[world.mood];
    mood.sky.forEach((c, i) => (this.sky.uniforms.uSky.value[i] as THREE.Vector3).set(...hex(c)));
    mood.ground.forEach((c, i) => (this.sky.uniforms.uGround.value[i] as THREE.Vector3).set(...hex(c)));
    this.sky.uniforms.uHorizon.value = (540 - (isBook(world) ? asideY(mood.horizon) : mood.horizon)) / 100;
  }

  /** Dives into a world. In `read` only the parts that are `there` are painted yet; in `recall` those are what was forgotten. */
  async enter(world: World, mode: "read" | "recall", there: boolean[]) {
    const scene = ++this.scene;
    this.featured = "";
    this.to(() => this.dolly, (v) => (this.dolly = v), 7, 1, inQuad);
    await this.fade(0, 0.95);
    if (scene !== this.scene) return;
    this.reset();
    this.load(`world:${world.id}`, () => worldScene(world));
    this.ground(world);
    this.lay(1);
    const book = isBook(world);
    // A book keeps its page on the left, down to the foot. Elsewhere the ground runs on under the words.
    this.u.uMargin.value.set(book ? -1.2 : -2.3, book ? -9 : -2.85, book ? 0.55 : 1.3);
    this.u.uBrush.value = book ? 1 : 0;
    // Paper beside a dark painting must not glow, whether it is the reader's page or a child's drawing.
    this.glow = book || world.picture ? 0.25 : 1;
    this.drift = this.calm ? undefined : driftOf(world);
    const lost = mode === "recall";
    for (let i = 0; i < PARTS; i++) {
      this.lights[i] = 1;
      this.u.uInk.value[i] = 1;
      this.part(i).set(there[i] || i === SCENERY ? 1 : 0, lost && i !== SCENERY ? 1 : 0, 0, 0);
    }
    this.u.uPaint.value = lost ? 0 : 1;
    this.u.uClear.value = lost || book ? 1 : 0;
    this.sky.uniforms.uVoid.value = 1;
    this.dolly = -5;
    this.to(() => this.dolly, (v) => (this.dolly = v), 0, 3, outCubic);
    this.to(() => this.sky.uniforms.uVoid.value, (v) => (this.sky.uniforms.uVoid.value = v), 0, 2.2, inOut);
    this.to(() => this.final.uniforms.uRead.value, (v) => (this.final.uniforms.uRead.value = v), lost || book ? 0 : 1, 2, linear);
    void this.fade(1, 1.5);
    await this.wait(0.7);
  }

  /** Leans in towards the part of the story that is being told, or back again, to see the whole of it. */
  attend(i?: number) {
    if (i === this.near) return;
    this.near = i;
    const { x, y } = i === undefined ? { x: 960, y: 540 } : this.centers[i];
    const goal = { x: (x - 960) * 0.0006, y: (540 - y) * 0.0006, z: i === undefined ? 0 : 0.7 };
    for (const k of ["x", "y", "z"] as const) void this.to(() => this.lean[k], (v) => (this.lean[k] = v), goal[k], 2.6, inOut);
  }

  /** Letters leave the page and become what it describes. */
  async build(i: number) {
    this.attend(i);
    this.onCue("lift");
    const p = this.part(i);
    await this.to(() => p.x, (v) => (p.x = v), 1, 3.4, linear);
  }

  /** Paints a part as far as its passage has been read. */
  grow(i: number, amount: number) {
    this.attend(i);
    const p = this.part(i);
    this.to(() => p.x, (v) => (p.x = v), amount, 0.45, outCubic);
  }

  /** The page is gone: colour drains to ink, and the wind takes the letters. Parts that nobody is asked about leave no trace. */
  async forget(asked: boolean[]) {
    this.attend();
    this.onCue("crumble");
    this.to(() => this.final.uniforms.uRead.value, (v) => (this.final.uniforms.uRead.value = v), 0, 1.6, linear);
    this.to(() => this.u.uPaint.value, (v) => (this.u.uPaint.value = v), 0, 4.2, drain);
    this.to(() => this.u.uClear.value, (v) => (this.u.uClear.value = v), 1, 2.4, inOut, 0.9);
    await Promise.all(
      asked.map((kept, i) => {
        const p = this.part(i);
        if (!kept) return this.to(() => p.x, (v) => (p.x = v), 0, 2, linear);
        p.x = 1;
        return this.to(() => p.y, (v) => (p.y = v), 1, 4.2, linear, 0.9 + (asked.length - 1 - i) * 0.3);
      }),
    );
  }

  /** A held breath, then everything rushes home. */
  async restore(indices: number[]) {
    if (!indices.length) return;
    const { scene } = this;
    this.onCue("hush");
    this.to(() => this.pace, (v) => (this.pace = v), 0.02, 0.25, outCubic);
    await this.wait(0.75);
    if (scene !== this.scene) return;
    await Promise.all(
      indices.map(async (i, n) => {
        const p = this.part(i);
        await this.to(() => p.y, (v) => (p.y = v), 0, 1.15, rush, n * 0.42);
        if (scene !== this.scene) return;
        this.pace = 1;
        this.direction[i] = 1;
        this.onCue("land");
        void this.to(() => p.w, (v) => (p.w = v), 0.55, 0.3, inOut).then(() => {
          if (scene === this.scene) void this.to(() => p.w, (v) => (p.w = v), 0, 1.4, outCubic);
        });
        this.to(() => p.z, (v) => (p.z = v), 0, 0.7, outCubic);
        const wash = this.u.uWash.value[i] as THREE.Vector4;
        this.to(() => wash.z, (v) => (wash.z = v), Math.min(6.2, Math.max(3.2, this.centers[i].reach / 100 + 1.4)), 2.6, outCubic);
        // A river that runs off the sheet stays ink wherever the wash has not reached it.
        if (this.centers[i].reach < 900) this.to(() => this.u.uInk.value[i], (v) => (this.u.uInk.value[i] = v), 0, 1.5, inOut);
        this.dolly = 0.34;
        this.to(() => this.dolly, (v) => (this.dolly = v), 0, 1.3, outCubic);
      }),
    );
    if (scene !== this.scene) return;
    this.pace = 1;
    await this.wait(0.9);
  }

  /** A wrong memory: the part returns, but red, and its currents run backwards. */
  async breakPart(i: number) {
    this.onCue("break");
    const p = this.part(i);
    this.direction[i] = -1.5;
    this.to(() => p.z, (v) => (p.z = v), 1, 1.2, outCubic);
    await this.to(() => p.y, (v) => (p.y = v), 0, 1.8, inOut);
  }

  async mend(i: number) {
    this.onCue("mend");
    const { scene } = this;
    const p = this.part(i);
    this.direction[i] = 1;
    await this.to(() => p.z, (v) => (p.z = v), 0, 1.1, outCubic);
    if (scene !== this.scene) return;
    p.y = Math.min(p.y, 0.02);
    await this.restore([i]);
  }

  /** Every part remembered: colour reaches the last corner of the sheet. */
  async alive() {
    this.onCue("alive");
    this.to(() => this.lift, (v) => (this.lift = v), 1, 5, inOut);
    this.to(() => this.u.uClear.value, (v) => (this.u.uClear.value = v), 0, 3.6, inOut);
    this.u.uWash.value.forEach((w: THREE.Vector4, i: number) => i !== SCENERY && w.z > 0 && this.to(() => w.z, (v) => (w.z = v), 26, 4.5, inOut));
    await this.to(() => this.u.uPaint.value, (v) => (this.u.uPaint.value = v), 1, 4.5, inOut);
  }

  setVoice(level: number) {
    this.voiceTarget = Math.min(1, level);
  }

  /** Tells the letters where the page is on screen, so they can lift off it. */
  setPage(box: DOMRect) {
    const unit = this.unit();
    this.u.uPage.value.set((box.left + box.width / 2 - innerWidth / 2) * unit, (innerHeight / 2 - box.top - box.height / 2) * unit, box.width * unit * 0.95, box.height * unit * 0.9);
  }

  // ---- inside ----

  private get u() {
    return this.letters.uniforms;
  }
  private part(i: number) {
    return this.u.uParts.value[i] as THREE.Vector4;
  }
  /** World units per CSS pixel at the depth of the sheet. */
  private unit() {
    return (2 * Math.tan((this.camera.fov * Math.PI) / 360) * CAMERA) / innerHeight;
  }

  private reset() {
    // Finish whatever was moving, so nobody waits forever for a world that is gone.
    const old = this.tweens;
    this.tweens = [];
    old.forEach((t) => t.done());
    this.pace = 1;
    this.lift = 0;
    this.globes = false;
    this.u.uClear.value = 0;
    this.direction.fill(1);
    this.u.uWash.value.forEach((w: THREE.Vector4) => w.set(0, 0, 0, 0));
    this.u.uBrush.value = 0;
    this.drift = undefined;
    this.near = undefined;
    this.lean = { x: 0, y: 0, z: 0 };
  }

  private load(id: string, make: () => Buffers) {
    this.recover();
    let b = this.cache.get(id);
    if (!b) {
      if (this.cache.size > 12) this.cache.clear();
      this.cache.set(id, (b = make()));
    }
    this.centers = b.centers;
    b.centers.forEach((c, i) => (this.u.uWash.value[i] as THREE.Vector4).set((c.x - 960) / 100, (540 - c.y) / 100, 0, c.reach / 100));
    if (this.mesh) {
      this.front.remove(this.mesh);
      this.mesh.geometry.dispose();
    }
    this.mesh = this.weave(b);
    this.front.add(this.mesh);
  }

  /** All letters of a scene, ready to be drawn. */
  private weave(b: Omit<Buffers, "centers">) {
    const g = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(1, 1);
    g.index = plane.index;
    g.setAttribute("position", plane.getAttribute("position"));
    g.setAttribute("aHome", new THREE.InstancedBufferAttribute(b.home, 4));
    g.setAttribute("aLook", new THREE.InstancedBufferAttribute(b.look, 4, true));
    g.setAttribute("aMisc", new THREE.InstancedBufferAttribute(b.misc, 4));
    g.setAttribute("aFlow", new THREE.InstancedBufferAttribute(b.flow, 4));
    g.instanceCount = b.count;
    const mesh = new THREE.Mesh(g, this.letters);
    mesh.frustumCulled = false;
    return mesh;
  }

  private to(get: () => number, set: (v: number) => void, to: number, time: number, ease: Ease, delay = 0): Promise<void> {
    return new Promise((done) => this.tweens.push({ t: 0, time, delay, ease, from: 0, to, get, set, done, began: false }));
  }
  private wait(seconds: number) {
    return this.to(() => 0, () => {}, 1, seconds, linear);
  }
  private fade(to: number, time: number) {
    return this.to(() => this.u.uFade.value, (v) => (this.u.uFade.value = v), to, time, linear);
  }

  private resize = () => {
    const w = innerWidth;
    const h = innerHeight;
    const aspect = w / h;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = aspect;
    // The sheet is 16:9. On narrower windows, step back until its full width fits.
    this.camera.fov = (Math.atan((5.4 * Math.max(1, 1.7778 / aspect)) / CAMERA) * 360) / Math.PI;
    this.camera.updateProjectionMatrix();
    const [W, H] = [Math.round(w * this.ratio), Math.round(h * this.ratio)];
    this.targets.forEach((t) => t.dispose());
    const target = (x: number, y: number) => new THREE.WebGLRenderTarget(Math.max(1, x), Math.max(1, y), { depthBuffer: false, type: THREE.UnsignedByteType });
    this.targets = [target(W, H), target(W >> 2, H >> 2), target(W >> 2, H >> 2), target(W, H)];
    this.sky.uniforms.uPaper.value = this.targets[3].texture;
    this.stale = true;
    this.final.uniforms.uSize.value.set(W, H);
    this.u.uHeight.value = H;
    this.sky.uniforms.uAspect.value = aspect;
    this.lay(this.featured ? FEATURED : 1);
  };

  private move = (e: PointerEvent) => {
    this.pointer.x = (e.clientX / innerWidth) * 2 - 1;
    this.pointer.y = (e.clientY / innerHeight) * 2 - 1;
  };

  private advance(dt: number) {
    const done: Tween[] = [];
    for (const t of this.tweens) {
      if ((t.delay -= dt) > 0) continue;
      if (!t.began) {
        t.began = true;
        t.from = t.get();
      }
      t.t += dt;
      const k = t.time <= 0 ? 1 : Math.min(1, t.t / t.time);
      t.set(t.from + (t.to - t.from) * t.ease(k));
      if (k === 1) done.push(t);
    }
    if (done.length) {
      this.tweens = this.tweens.filter((t) => !done.includes(t));
      done.forEach((t) => t.done());
    }
  }

  /** If this laptop struggles, lower the resolution first and the number of letters second. */
  private balance(ms: number) {
    if (this.frames.push(ms) < 120) return;
    // Judged by the middle of the last frames, so a hitch while something loads does not count.
    const pace = this.frames.sort((a, b) => a - b).slice(24, 96).reduce((a, b) => a + b) / 72;
    const before = this.before;
    this.frames = [];
    this.before = 0;
    this.smooth = pace < 18;
    if (pace <= this.bearable) return;
    if (before && pace > before * 0.95) {
      // Drawing less did not help, so something else holds the frames back, such as a battery saver.
      this.bearable = pace * 1.3;
      return this.setQuality(this.quality - 1);
    }
    this.before = pace;
    this.setQuality(this.quality + 1);
  }

  private setQuality(steps: number) {
    const least = Math.min(0.75, this.full);
    const sharp = Math.ceil(Math.log(least / this.full) / Math.log(0.8));
    this.quality = steps;
    this.u.uKeep.value = Math.max(0.45, 0.85 ** Math.max(0, steps - sharp));
    const ratio = Math.max(least, this.full * 0.8 ** steps);
    if (ratio === this.ratio) return;
    this.ratio = ratio;
    this.resize();
  }

  /** While the screen is dark between scenes, win back quality that was lost to a passing slowdown. Once only. */
  private recover() {
    this.frames = [];
    this.before = 0;
    if (!this.smooth || !this.quality || this.raised) return;
    this.raised = true;
    this.setQuality(0);
  }

  /** Moving the pointer parts the letters like leaves. They settle again behind it. */
  private stir(dt: number) {
    if (this.calm) return;
    const [h, unit] = [this.hand, this.unit()];
    const [x, y] = [(this.pointer.x * innerWidth * unit) / 2, (-this.pointer.y * innerHeight * unit) / 2];
    const speed = Math.hypot(x - h.toX, y - h.toY) / Math.max(dt, 0.004);
    if (speed > 0.5) h.way = Math.atan2(y - h.toY, x - h.toX);
    [h.toX, h.toY] = [x, y];
    h.x += (x - h.x) * Math.min(1, dt * 14);
    h.y += (y - h.y) * Math.min(1, dt * 14);
    const pull = Math.min(1, speed / 9);
    h.pull += (pull - h.pull) * Math.min(1, dt * (pull > h.pull ? 9 : 1.6));
    (this.u.uHand.value as THREE.Vector4).set(h.x, h.y, h.pull, h.way);
  }

  private frame = (now: number) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
    const ms = this.last ? now - this.last : 16;
    this.last = now;
    // A longer gap is a page in the background or a world being built, not a slow picture.
    if (ms < 250) this.balance(ms);
    else this.frames = [];
    const dt = Math.min(0.05, ms / 1000);
    this.advance(dt);
    const u = this.u;
    const life = dt * this.pace;
    u.uTime.value += life * (this.calm ? 0.35 : 1);
    for (let i = 0; i < PARTS; i++) u.uPhase.value[i] += life * this.direction[i] * (this.calm ? 0.12 : 1);
    this.voice += (this.voiceTarget - this.voice) * Math.min(1, dt * 9);
    u.uVoice.value = this.voice;

    this.stir(dt);
    u.uHurt.value = Math.max(...u.uParts.value.map((p: THREE.Vector4) => p.z));

    const t = u.uTime.value;
    const lies = u.uFrame.value as THREE.Vector3;
    for (let i = 0; i < PARTS; i++) {
      const [x, y, seen = 1] = i === SCENERY ? [0, 0] : (this.drift?.(i, t) ?? [0, 0]);
      if (!this.globes) (u.uPlace.value[i] as THREE.Vector4).set(x * lies.z + lies.x, y * lies.z + lies.y, 0, lies.z);
      u.uVital.value[i] = this.lights[i] * seen;
    }
    const sway = this.calm ? 0 : 1;
    this.look.x += (this.pointer.x * sway - this.look.x) * dt * 1.6;
    this.look.y += (this.pointer.y * sway - this.look.y) * dt * 1.6;
    const { x, y, z } = this.lean;
    this.camera.position.set(this.look.x * 0.55 + (Math.sin(t * 0.11) * 0.22 + x) * sway, -this.look.y * 0.32 + (Math.sin(t * 0.083) * 0.12 + y) * sway + this.lift * 0.12, CAMERA - (this.dolly + z) * sway + this.lift * 0.35);
    this.camera.lookAt(this.look.x * 0.12 + x * sway, y * sway, -2);
    this.camera.updateMatrixWorld();
    this.sky.uniforms.uShift.value.set(this.look.x * 0.12, -this.look.y * 0.08);
    this.draw(this.front, this.camera, this.targets, null, this.glow);
  };

  private draw(front: THREE.Scene, camera: THREE.Camera, targets: THREE.WebGLRenderTarget[], out: THREE.WebGLRenderTarget | null, glow: number) {
    const r = this.renderer;
    const [main, a, b, paper] = targets;
    const pass = (m: THREE.RawShaderMaterial, to: THREE.WebGLRenderTarget | null) => {
      this.screen.material = m;
      r.setRenderTarget(to);
      r.render(this.quad, this.flat);
    };
    if (this.stale && !out) {
      pass(this.paper, paper);
      this.stale = false;
    }
    r.setRenderTarget(main);
    r.render(this.back, this.flat);
    r.render(front, camera);
    const soften = (from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget, x: number, y: number, bright: number) => {
      this.blur.uniforms.uMap.value = from.texture;
      this.blur.uniforms.uStep.value.set(x / a.width, y / a.height);
      this.blur.uniforms.uBright.value = bright;
      pass(this.blur, to);
    };
    soften(main, a, 1.1, 0, 1);
    soften(a, b, 0, 1.1, 0);
    soften(b, a, 2.4, 0, 0);
    soften(a, b, 0, 2.4, 0);
    // Glow belongs to painted worlds and to space, never to bare paper.
    const dark = Math.max(this.sky.uniforms.uVoid.value, this.u.uPaint.value);
    this.final.uniforms.uBloom.value = (0.05 + 0.3 * dark) * glow;
    this.final.uniforms.uMap.value = main.texture;
    this.final.uniforms.uBlur.value = b.texture;
    pass(this.final, out);
  }
}
