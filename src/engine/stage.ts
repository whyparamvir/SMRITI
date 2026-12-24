import * as THREE from "three";
import { isBook } from "@/lib/follow";
import type { World } from "@/lib/types";
import { ATLAS_SIDE, GLYPH_COUNT, makeAtlas, type Fonts } from "./glyphs";
import { CAMERA, hex, MEMORIES, PARTS, SCENERY, type Buffers } from "./paint";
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
/** From 1, just remembered, to 0, due. A world that was never read has none: it waits, dim but whole. */
type Vitality = number | undefined;
const fading = (v: Vitality) => (v === undefined ? { light: 0.86, gone: 0 } : { light: 0.1 + 0.9 * v, gone: 0.42 * (1 - v) ** 1.5 });

/** Where a globe hangs on the screen: its middle and its width, in CSS pixels. Without a width it is out of sight. */
export type Spot = { x: number; y: number; d: number };
/** The width of a globe, in units of the stage, and how far its middle lies above the middle of the sheet. */
const GLOBE = 7.9;
const ABOVE = 0.7;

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
  private turning = 0;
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
  /** The one globe that stands on the right, beside words. Otherwise each hangs at the spot the page gives it. */
  private single: number | undefined;
  private spots: Spot[] = [];
  /** The sky is what is on the stage, and its globes can be moved. */
  private night = false;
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
    const shared = { uLattice: { value: this.noise }, uTime: { value: 0 }, uPaint: { value: 0 }, uClear: { value: 0 }, uMargin: { value: new THREE.Vector3() }, uHurt: { value: 0 }, uWash: { value: vec4s() }, uAspect: { value: 1.78 } };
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

  /** Shows all worlds as globes hanging in space, and an empty book after them. With `single`, only that one is seen. */
  async showSky(worlds: Emblem[], vitality: Vitality[], single?: number, then?: () => void) {
    const scene = ++this.scene;
    this.single = single;
    this.night = false;
    if (this.mesh) {
      // Night falls on whatever is there, so that paper never turns dark in one blink.
      const [night, read] = [this.sky.uniforms.uVoid, this.final.uniforms.uRead];
      this.to(() => night.value, (v) => (night.value = v), 1, 0.65, inOut);
      this.to(() => read.value, (v) => (read.value = v), 0, 0.65, linear);
      await this.fade(0, 0.7);
      if (scene !== this.scene) return;
    }
    this.glow = 1;
    this.reset();
    this.load(`sky:${worlds.map((w) => w.id).join()}`, () => skyScene([...worlds, BLANK]));
    for (let i = 0; i < PARTS; i++) {
      const { light, gone } = i === SCENERY ? { light: 1, gone: 0 } : fading(i === worlds.length ? WAITING : vitality[i]);
      this.part(i).set(1, gone, 0, 0);
      this.u.uInk.value[i] = 0;
      this.u.uVital.value[i] = light;
    }
    this.sky.uniforms.uVoid.value = 1;
    this.final.uniforms.uRead.value = 0;
    this.night = true;
    this.place(true);
    then?.();
    this.dolly = -2.5;
    this.to(() => this.dolly, (v) => (this.dolly = v), 0, 2.6, outCubic);
    // There is enough to see, and to press, well before the last star is out.
    void this.fade(1, 1.4);
    await this.wait(0.45);
  }

  /** Leaves one globe, large on the right, and room for words on the left. */
  stand(i: number) {
    this.single = i;
    this.place(false);
  }
  /** Hangs every globe where the page has a spot for it: at once, or gliding there. */
  hang(spots: Spot[], now: boolean) {
    const waiting = this.single !== undefined;
    this.single = undefined;
    this.spots = spots;
    this.place(now && !waiting);
  }

  /** An empty book waits beside whoever is making a world. A second one, still unwritten, lies over it. */
  async showMaking() {
    await this.showSky([BLANK, BLANK], [WAITING, 1], 0, () => {
      (this.u.uPlace.value[1] as THREE.Vector4).copy(this.u.uPlace.value[0] as THREE.Vector4);
      this.part(1).x = 0;
    });
  }
  /** The book warms as its story grows, from 0 to 1. */
  warm(story: number) {
    this.setVital([WAITING + (1 - WAITING) * story]);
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

  /** Lets worlds fade or brighten where they hang. */
  setVital(vitality: Vitality[]) {
    vitality.forEach((v, i) => {
      const { light, gone } = fading(v);
      const p = this.part(i);
      this.to(() => this.u.uVital.value[i], (x) => (this.u.uVital.value[i] = x), light, 0.5, outCubic);
      this.to(() => p.y, (x) => (p.y = x), gone, 0.5, outCubic);
    });
  }

  private place(now: boolean) {
    if (!this.night) return;
    const turn = ++this.turning;
    const unit = this.unit();
    for (let p = 0; p < SCENERY; p++) {
      const place = this.u.uPlace.value[p] as THREE.Vector4;
      const { x, y, d } = this.spots[p] ?? { x: innerWidth / 2, y: innerHeight, d: 0 };
      // Out of sight, a globe is a point. It waits where it will be needed, and opens from there.
      const w = this.single === undefined ? Math.max(0.0001, (d * unit) / GLOBE) : 0.0001;
      const goal = p === this.single ? new THREE.Vector4(3.1, 0.1, 0, 0.98) : new THREE.Vector4((x - innerWidth / 2) * unit, (innerHeight / 2 - y) * unit - ABOVE * w, 0, w);
      const from = place.clone();
      if (now) place.copy(goal);
      else void this.to(() => 0, (v) => turn === this.turning && place.lerpVectors(from, goal, v), 1, 0.8, outCubic);
    }
  }

  /** Dives into a world. In `read` it starts bare; in `recall` it starts already forgotten. */
  async enter(world: World, mode: "read" | "recall") {
    const scene = ++this.scene;
    this.to(() => this.dolly, (v) => (this.dolly = v), 7, 1, inQuad);
    await this.fade(0, 0.95);
    if (scene !== this.scene) return;
    this.night = false;
    this.reset();
    this.load(`world:${world.id}`, () => worldScene(world));
    const mood = MOODS[world.mood];
    mood.sky.forEach((c, i) => (this.sky.uniforms.uSky.value[i] as THREE.Vector3).set(...hex(c)));
    mood.ground.forEach((c, i) => (this.sky.uniforms.uGround.value[i] as THREE.Vector3).set(...hex(c)));
    const book = isBook(world);
    this.sky.uniforms.uHorizon.value = (540 - (book ? asideY(mood.horizon) : mood.horizon)) / 100;
    // A book keeps its page on the left, down to the foot. Elsewhere the ground runs on under the words.
    this.u.uMargin.value.set(book ? -1.2 : -2.3, book ? -9 : -2.85, book ? 0.55 : 1.3);
    this.u.uBrush.value = book ? 1 : 0;
    // Paper beside a dark painting must not glow, whether it is the reader's page or a child's drawing.
    this.glow = book || world.picture ? 0.25 : 1;
    this.drift = this.calm ? undefined : driftOf(world);
    const lost = mode === "recall";
    for (let i = 0; i < PARTS; i++) {
      (this.u.uPlace.value[i] as THREE.Vector4).set(0, 0, 0, 1);
      this.u.uVital.value[i] = 1;
      this.u.uInk.value[i] = 1;
      this.part(i).set(lost || i === SCENERY ? 1 : 0, lost && i !== SCENERY ? 1 : 0, 0, 0);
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

  /** The page is gone: colour drains to ink, and the wind takes the letters. */
  async forget(parts: number) {
    this.attend();
    this.onCue("crumble");
    this.to(() => this.final.uniforms.uRead.value, (v) => (this.final.uniforms.uRead.value = v), 0, 1.6, linear);
    this.to(() => this.u.uPaint.value, (v) => (this.u.uPaint.value = v), 0, 4.2, drain);
    this.to(() => this.u.uClear.value, (v) => (this.u.uClear.value = v), 1, 2.4, inOut, 0.9);
    await Promise.all(
      Array.from({ length: parts }, (_, i) => {
        const p = this.part(i);
        p.x = 1;
        return this.to(() => p.y, (v) => (p.y = v), 1, 4.2, linear, 0.9 + (parts - 1 - i) * 0.3);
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
      if (this.cache.size > 6) this.cache.clear();
      this.cache.set(id, (b = make()));
    }
    this.centers = b.centers;
    b.centers.forEach((c, i) => (this.u.uWash.value[i] as THREE.Vector4).set((c.x - 960) / 100, (540 - c.y) / 100, 0, c.reach / 100));
    const g = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(1, 1);
    g.index = plane.index;
    g.setAttribute("position", plane.getAttribute("position"));
    g.setAttribute("aHome", new THREE.InstancedBufferAttribute(b.home, 4));
    g.setAttribute("aLook", new THREE.InstancedBufferAttribute(b.look, 4, true));
    g.setAttribute("aMisc", new THREE.InstancedBufferAttribute(b.misc, 4));
    g.setAttribute("aFlow", new THREE.InstancedBufferAttribute(b.flow, 4));
    g.instanceCount = b.count;
    if (this.mesh) {
      this.front.remove(this.mesh);
      this.mesh.geometry.dispose();
    }
    this.mesh = new THREE.Mesh(g, this.letters);
    this.mesh.frustumCulled = false;
    this.front.add(this.mesh);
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
    for (let i = 0; this.drift && i < MEMORIES; i++) {
      const [x, y, seen = 1] = this.drift(i, t);
      (u.uPlace.value[i] as THREE.Vector4).set(x, y, 0, 1);
      u.uVital.value[i] = seen;
    }
    const sway = this.calm ? 0 : 1;
    this.look.x += (this.pointer.x * sway - this.look.x) * dt * 1.6;
    this.look.y += (this.pointer.y * sway - this.look.y) * dt * 1.6;
    const { x, y, z } = this.lean;
    this.camera.position.set(this.look.x * 0.55 + (Math.sin(t * 0.11) * 0.22 + x) * sway, -this.look.y * 0.32 + (Math.sin(t * 0.083) * 0.12 + y) * sway + this.lift * 0.12, CAMERA - (this.dolly + z) * sway + this.lift * 0.35);
    this.camera.lookAt(this.look.x * 0.12 + x * sway, y * sway, -2);
    this.camera.updateMatrixWorld();
    this.sky.uniforms.uShift.value.set(this.look.x * 0.12, -this.look.y * 0.08);
    this.draw();
  };

  private draw() {
    const r = this.renderer;
    const [main, a, b, paper] = this.targets;
    const pass = (m: THREE.RawShaderMaterial, to: THREE.WebGLRenderTarget | null) => {
      this.screen.material = m;
      r.setRenderTarget(to);
      r.render(this.quad, this.flat);
    };
    if (this.stale) pass(this.paper, paper);
    this.stale = false;
    r.setRenderTarget(main);
    r.render(this.back, this.flat);
    r.render(this.front, this.camera);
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
    this.final.uniforms.uBloom.value = (0.05 + 0.3 * dark) * this.glow;
    this.final.uniforms.uMap.value = main.texture;
    this.final.uniforms.uBlur.value = b.texture;
    pass(this.final, null);
  }
}
