import * as THREE from "three";
import { hasChapters } from "@/lib/chapters";
import type { Look } from "@/lib/covers";
import type { World } from "@/lib/types";
import { around, closeUp, isAway, isCut, nearness, WHOLE, type Aim, type Pane } from "./camera";
import { ATLAS_SIDE, breath, GLYPH_COUNT, makeAtlas, type Fonts } from "./glyphs";
import { CAMERA, hex, PARTS, ROOM, SCENERY, THINGS, type Box, type Buffers, type Deed, type Live, type Room } from "./paint";
import { asideY, BLANK, driftOf, shelfScene, skyScene, worldScene, type Emblem } from "./scenes";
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

type Tween = { t: number; time: number; delay: number; ease: Ease; from: number; to: number; get: () => number; set: (v: number) => unknown; done: () => void; began: boolean };
export type Cue = "lift" | "hush" | "land" | "crumble" | "break" | "mend" | "alive";

/**
 * Where the ink of each glyph lies in its cell, so its quad can be cut to fit. Smaller mip levels
 * blur the ink outwards, so every level is measured: a row per level, with left, right, bottom, top.
 */
async function measureInk(boxes: THREE.DataTexture, canvas: HTMLCanvasElement) {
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
    if (glyph % 5 === 0) await breath();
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
  boxes.image.data!.set(out);
  boxes.needsUpdate = true;
}
/** Until they are measured, all letters fill their cells. */
function wholeCells() {
  const t = new THREE.DataTexture(new Uint8Array(GLYPH_COUNT * INK_LEVELS * 4).map((_, i) => (i % 2 ? 255 : 0)), GLYPH_COUNT, INK_LEVELS);
  t.needsUpdate = true;
  return t;
}

/** How much of the empty book is there before a word is written. */
const WAITING = 0.45;
/** From 1, just remembered, to 0, due. A world that was never read has none, and nothing to lose. */
type Vitality = number | undefined;
const fading = (v: Vitality = 1) => ({ light: 0.1 + 0.9 * v, gone: 0.42 * (1 - v) ** 1.5 });

/** Seconds in which a thing is painted once it has been named. */
const OPENING = 1.5;
/** Seconds for which the last scene of a story stays as it ended. */
const CURTAIN = 3;
/** Colour runs this much further while someone reads than when a single part is remembered. */
const SPREAD = 1.5;

/** Where a globe hangs, beside words, and its size. */
const GLOBE_AT = [3.1, 0.1, 0, 0.98];
const MIDDLE = [0, 0, 0, 1];
const SHELVES = "shelves";
/** Above a list of chapters, the painting is this much smaller, in the upper right corner. */
const FEATURED = 0.76;
/** The piece of the sheet that becomes a cover, in its pixels, and the size of the cover itself. */
const CUT = { x: 662, y: 86, w: 1300, h: 975 };
const COVER = { w: 960, h: 720 };


/** A uniform's value that can be changed without touching the one in use. */
const spare = (v: unknown): unknown => (Array.isArray(v) ? v.map(spare) : v instanceof THREE.Texture ? v : ((v as { clone?: () => unknown } | null)?.clone?.() ?? v));

/** Something with a life of its own: at which word of its passage it comes, how much of it is painted, and what it is doing. */
type Actor = Omit<Buffers["things"][number], "then"> & {
  at: number;
  born: number;
  /** How much colour it has of its own, wherever the wash has got to. */
  ripe: number;
  called: boolean;
  /** How far it is out of sight, because the reader is in a room and it is not. */
  hidden: number;
  then: (Deed & { at: number; done: boolean })[];
  pose: typeof PLACE;
  /** How often each of these has been sent somewhere. */
  turns: Partial<Record<keyof typeof PLACE, number>>;
  /** How it moved before, and how far it has gone over to the new way. */
  was?: Live;
  now?: Live;
  over: number;
};
/** Where a thing is in the finished picture. */
const PLACE = { x: 0, y: 0, turn: 0, size: 1, gone: 0 };
const SOFT = 0.6;
/** Someone smaller than this is a long way off. */
const FAR = 0.4;
/** So many seconds pass before the walls of a room, or the world outside, are out of sight. */
const LEAVES = 0.9;

/** Whether this browser can move a painting: with a graphics card, only by reckoning every dot itself, or not at all. */
export function power(): "full" | "slow" | "none" {
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return "none";
  const known = gl.getExtension("WEBGL_debug_renderer_info");
  const card = String(gl.getParameter(known ? known.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return /swiftshader|llvmpipe|softpipe|basic render/i.test(card) ? "slow" : "full";
}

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
  /** Which thing the camera leans towards, and how far it has leant. */
  private near: number | undefined;
  private lean = { x: 0, y: 0, z: 0 };
  /** Where it will be in a moment. */
  private aim: Aim = { x: 0, y: 0, z: 0 };
  /** The passage that is being read. */
  private passage = 0;
  private gathers = false;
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
  private things: Actor[] = [];
  /** The rooms of the book, and the words of their passages at which they are entered and left. */
  private rooms: (Room & { from: number; to: number })[] = [];
  private room: Stage["rooms"][number] | undefined;
  /** Walls are up. */
  private walled = false;
  /** 0 in the open air, 1 in a room. */
  private inside = 0;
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
  private shown!: Buffers;
  /** The noise of the paper has to be drawn again. */
  private stale = true;
  private disposed = false;
  /** The letters are cut to fit. Before that, how fast this laptop draws them says nothing. */
  private measured = false;
  /** How bright each part is, before its world moves it. */
  private lights = new Array<number>(PARTS).fill(1);
  /** The world whose painting hangs behind the menu, or the sky in which every book is closed. */
  private featured = "";
  /** How large it hangs there: smaller above a list of chapters. */
  private hung = 1;
  /** Globes hang where they were put. Worlds lie on the sheet. */
  private globes = false;
  private calm = false;
  /** Where the sheet lies before the camera moves: its middle, and its size. */
  private lies = new THREE.Vector3(0, 0, 1);
  /** The bare page on the left of the screen: its right edge, and how softly it ends. */
  private margin = new THREE.Vector3();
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
      uInkBox: { value: wholeCells() },
      uHeight: { value: 1 },
      uVoice: { value: 0 },
      uKeep: { value: 1 },
      uFade: { value: 0 },
      uParts: { value: vec4s() },
      uPlace: { value: vec4s().map((v) => v.set(0, 0, 0, 1)) },
      uPhase: { value: new Array(PARTS).fill(0) },
      uBrush: { value: 0 },
      uRoom: { value: -1 },
      uHand: { value: new THREE.Vector4() },
      uCalm: { value: 0 },
      uThing: { value: Array.from({ length: THINGS }, () => new THREE.Vector4(0, 0, 0, 1)) },
      uPivot: { value: Array.from({ length: THINGS }, () => new THREE.Vector4(0, 0, 1, 0)) },
      uGone: { value: Array.from({ length: THINGS }, () => new THREE.Vector3()) },
      uInk: { value: new Array(PARTS).fill(1) },
      uVital: { value: new Array(PARTS).fill(1) },
      uPage: { value: new THREE.Vector4(-6.4, 0.2, 5, 3) },
    });
    Object.assign(this.letters, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    this.sky = raw(skyVertex, skyFragment, { ...shared, uPaper: { value: null }, uVoid: { value: 1 }, uShift: { value: new THREE.Vector2() }, uSky: { value: MOODS.dusk.sky.map((c) => new THREE.Vector3(...hex(c))) }, uGround: { value: MOODS.dusk.ground.map((c) => new THREE.Vector3(...hex(c))) }, uHorizon: { value: -2.7 }, uWall: { value: new THREE.Vector4() } });
    this.paper = raw(skyVertex, paperFragment, shared);
    this.blur = raw(skyVertex, blurFragment, { uMap: { value: null }, uStep: { value: new THREE.Vector2() }, uBright: { value: 0 } });
    this.final = raw(skyVertex, finalFragment, { ...shared, uMap: { value: null }, uBlur: { value: null }, uBloom: { value: 0.5 }, uSize: { value: new THREE.Vector2() } });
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
  }

  static async create(canvas: HTMLCanvasElement, fonts: Fonts) {
    const stage = await Stage.painter(fonts, canvas);
    if (!stage.disposed) stage.raf = requestAnimationFrame(stage.frame);
    return stage;
  }
  /** One that nobody sees. It only paints covers. */
  static async painter(fonts: Fonts, canvas = document.createElement("canvas")) {
    const atlas = await makeAtlas(fonts);
    const stage = new Stage(canvas, atlas);
    await stage.prepare();
    void measureInk(stage.u.uInkBox.value, atlas.image as HTMLCanvasElement).then(() => (stage.measured = true));
    return stage;
  }
  /** The graphics card gets its programs ready by itself, so that the page can be used meanwhile. */
  private async prepare() {
    const plane = new THREE.PlaneGeometry(1, 1);
    const ready = (to: THREE.WebGLRenderTarget | null, ...all: THREE.Material[]) => {
      const scene = new THREE.Scene();
      for (const m of all) scene.add(new THREE.Mesh(plane, m));
      this.renderer.setRenderTarget(to);
      return this.renderer.compileAsync(scene, this.camera);
    };
    await Promise.all([ready(this.targets[0], this.letters, this.sky, this.paper, this.blur), ready(null, this.final)]);
    plane.dispose();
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

  /** Someone asked for less motion, or for all of it. */
  still(calm: boolean) {
    this.calm = calm;
    this.u.uCalm.value = calm ? 1 : 0;
  }

  /** Hangs letters in the night, where nothing carries them off: a planet, or a globe beside words. */
  private async hang(id: string, make: () => Buffers, lights: number[], gone = 0, at = GLOBE_AT) {
    const scene = await this.clear(0.65);
    if (scene === null) return false;
    this.load(`sky:${id}`, make);
    this.globes = true;
    for (let i = 0; i < PARTS; i++) {
      this.part(i).set(1, i === SCENERY ? 0 : gone, 0, 0);
      this.u.uInk.value[i] = 0;
      this.lights[i] = lights[i] ?? 1;
      (this.u.uPlace.value[i] as THREE.Vector4).fromArray(i === SCENERY ? MIDDLE : at);
    }
    this.sky.uniforms.uVoid.value = 1;
    this.dolly = -2.5;
    this.to(() => this.dolly, (v) => (this.dolly = v), 0, 2.6, outCubic);
    return true;
  }
  async showGlobe(world: Emblem, v?: Vitality) {
    const { light, gone } = fading(v);
    if (!(await this.hang(world.id, () => skyScene([world]), [light], gone))) return;
    // There is enough to see, and to press, well before the last star is out.
    void this.fade(1, 1.4);
    await this.wait(0.45);
  }

  /** An empty book waits beside whoever is making a world. A second one, still unwritten, lies over it. */
  async showMaking() {
    if (!(await this.hang("blank", () => skyScene([BLANK, BLANK]), [WAITING]))) return;
    this.part(1).x = 0;
    void this.fade(1, 1.4);
    await this.wait(0.45);
  }
  /** Every book is closed, and the night is empty but for the edge of a planet. */
  async shelve() {
    if (this.featured === SHELVES) return;
    if (!(await this.hang(SHELVES, shelfScene, [], 0, MIDDLE))) return;
    this.featured = SHELVES;
    const place = this.u.uPlace.value[0] as THREE.Vector4;
    if (!this.calm) place.y = -1.4;
    void this.to(() => place.y, (v) => (place.y = v), 0, 2.6, outCubic);
    void this.fade(1, 1.2);
    await this.wait(0.35);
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
    const p = this.part(1);
    p.x = 0;
    this.onCue("lift");
    void this.to(() => p.x, (v) => (p.x = v), 1, 3.4, linear);
  }

  /** Night falls on whatever is there, so that paper never turns dark in one blink. Resolves to nothing if something newer came. */
  private async clear(time: number): Promise<number | null> {
    const scene = ++this.scene;
    this.featured = "";
    if (this.mesh) {
      const night = this.sky.uniforms.uVoid;
      this.to(() => night.value, (v) => (night.value = v), 1, time, inOut);
      await this.fade(0, time);
      if (scene !== this.scene) return null;
    }
    this.glow = 1;
    this.reset();
    return scene;
  }

  /** The finished painting of a world, alive behind the menu. It pales as the world is forgotten. */
  async feature(world: World, v?: Vitality) {
    if (this.featured === world.id) return this.setVital(v);
    if ((await this.clear(0.4)) === null) return;
    this.featured = world.id;
    this.load(`world:${world.id}`, () => worldScene(world));
    this.ground(world);
    this.drift = driftOf(world);
    this.glow = 0.6;
    const { light, gone } = fading(v);
    for (let i = 0; i < PARTS; i++) {
      this.part(i).set(1, i === SCENERY ? 0 : gone, 0, 0);
      this.u.uInk.value[i] = 0;
      this.lights[i] = light;
    }
    this.u.uPaint.value = 1;
    this.lay((this.hung = hasChapters(world) ? FEATURED : 1));
    this.dolly = -1.2;
    this.to(() => this.dolly, (v) => (this.dolly = v), 0, 2.4, outCubic);
    this.to(() => this.sky.uniforms.uVoid.value, (v) => (this.sky.uniforms.uVoid.value = v), 0, 1.1, inOut);
    void this.fade(1, 1);
    await this.wait(0.35);
  }
  /** Lays the sheet over the whole screen, or smaller, in its upper right corner. */
  private lay(size: number) {
    const high = 5.4 * Math.max(1, 1.7778 / (innerWidth / innerHeight));
    this.lies.set(((high * innerWidth) / innerHeight) * (1 - size), high * (1 - size), size);
  }

  /** The painting behind the menu fades or brightens. */
  setVital(v: Vitality) {
    if (!this.featured || this.featured === SHELVES) return;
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
      const k = 1080 / CUT.h;
      const [x, y] = [(960 - CUT.x - CUT.w / 2) * 0.01 * k, (CUT.y + CUT.h / 2 - 540) * 0.01 * k];
      this.ground(world);
      this.u.uThing.value.forEach((t: THREE.Vector4) => t.set(0, 0, 0, 1));
      this.u.uPivot.value.forEach((p: THREE.Vector4) => p.set(0, 0, 1, 0));
      this.u.uGone.value.forEach((g: THREE.Vector3, i: number) => g.set(b.things[i]?.passing ? 1 : 0, 0, 0));
      for (let i = 0; i < PARTS; i++) {
        this.part(i).set(1, 0, 0, 0);
        this.u.uInk.value[i] = 0;
        this.u.uVital.value[i] = 1;
        (this.u.uPlace.value[i] as THREE.Vector4).set(x, y, 0, k);
      }
      for (const [name, value] of [["uKeep", 1], ["uFade", 1], ["uPaint", 1], ["uClear", 0], ["uBrush", 0], ["uVoice", 0], ["uHeight", h], ["uAspect", w / h], ["uHurt", 0]] as const) this.u[name].value = value;
      this.u.uHand.value.set(0, 0, 0, 0);
      this.u.uFrame.value.set(x, y, k);
      this.u.uMargin.value.set(-99, 1, 0);
      this.sky.uniforms.uVoid.value = 0;
      this.sky.uniforms.uWall.value.set(0, 0, 0, 0);
      this.sky.uniforms.uShift.value.set(0, 0);
      this.final.uniforms.uSize.value.set(w, h);
      this.draw(front, camera, targets, targets[3], 0.6);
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
      return [(c.x - CUT.x) / CUT.w, (c.y - CUT.y) / CUT.h, Math.min(0.62, Math.max(0.3, (c.spread * 3.4) / CUT.w))].map((n) => +n.toFixed(3)) as Look;
    });
    return { picture: await canvas.convertToBlob({ type: "image/webp", quality: 0.72 }), looks };
  }

  private ground(world: World) {
    const mood = MOODS[world.mood];
    mood.sky.forEach((c, i) => (this.sky.uniforms.uSky.value[i] as THREE.Vector3).set(...hex(c)));
    mood.ground.forEach((c, i) => (this.sky.uniforms.uGround.value[i] as THREE.Vector3).set(...hex(c)));
    this.sky.uniforms.uHorizon.value = (540 - asideY(mood.horizon)) / 100;
  }

  /**
   * Dives into a world. In `read` the sheet is bare, but for the parts that are `there`; in `recall` those are what was
   * forgotten. `at` tells at which word of its passage a cue comes.
   */
  async enter(world: World, mode: "read" | "recall", there: boolean[], at: (part: number, cue: string | number) => number, onPaper: () => void) {
    const scene = ++this.scene;
    this.featured = "";
    this.to(() => this.dolly, (v) => (this.dolly = v), 7, 1, inQuad);
    await this.fade(0, 0.95);
    if (scene !== this.scene) return;
    this.reset();
    this.load(`world:${world.id}`, () => worldScene(world));
    this.gathers = world.scene === "page" && !world.picture;
    this.ground(world);
    this.lay(1);
    // The sheet that a child has drawn on keeps its edge.
    this.margin.set(-1.2, 0.55, world.picture ? 0 : 2.9);
    const lost = mode === "recall";
    this.u.uBrush.value = lost ? 0 : 1;
    // Paper beside a dark painting must not glow.
    this.glow = 0.25;
    this.drift = driftOf(world);
    for (let i = 0; i < PARTS; i++) {
      this.lights[i] = 1;
      this.u.uInk.value[i] = !lost && there[i] ? 0 : 1;
      this.part(i).set(!lost || there[i] || i === SCENERY ? 1 : 0, lost && i !== SCENERY ? 1 : 0, 0, 0);
      if (!lost && there[i]) (this.u.uWash.value[i] as THREE.Vector4).z = this.wide(i) * SPREAD;
    }
    this.rooms = lost ? [] : this.shown.rooms.map((r) => ({ ...r, from: at(r.part, r.cue), to: r.until === undefined ? Infinity : at(r.part, r.until) }));
    if (!lost)
      for (const [i, t] of this.things.entries()) {
        if (t.part === SCENERY || i === ROOM) continue;
        if (there[t.part]) {
          // What happened in the chapters before has happened.
          t.now = t.live;
          for (const { part = t.part, to, live, turn = t.pose.turn, size = t.pose.size, gone = t.pose.gone } of t.then) {
            if (!there[part]) continue;
            t.pose = { x: to?.[0] ?? t.pose.x, y: to?.[1] ?? t.pose.y, turn, size, gone };
            t.now = live ?? t.now;
          }
        } else Object.assign(t, { called: false, born: 0, at: at(t.part, t.cue), now: t.live, pose: { ...PLACE } });
        // In a translation the words may change places, but nobody acts before they have come, or come back.
        const then = t.then.filter((d) => !there[d.part ?? t.part]);
        t.then = then.map((d) => ({ ...d, at: Math.max(d.part === undefined ? t.at : at(d.part, then.find((e) => e.part === d.part)!.cue), at(d.part ?? t.part, d.cue)) }));
      }
    this.u.uPaint.value = 0;
    this.u.uClear.value = 1;
    this.sky.uniforms.uVoid.value = 1;
    this.dolly = -5;
    onPaper();
    this.to(() => this.dolly, (v) => (this.dolly = v), 0, 3, outCubic);
    this.to(() => this.sky.uniforms.uVoid.value, (v) => (this.sky.uniforms.uVoid.value = v), 0, 2.2, inOut);
    void this.fade(1, 1.5);
    await this.wait(0.7);
  }

  /** The camera goes close to what has just been named, the closer the smaller it is, or back again, to see the whole picture. */
  attend(thing?: number, to = { x: 0, y: 0 }) {
    if (thing === undefined && this.near === undefined) return;
    this.near = thing;
    this.aim = { ...WHOLE };
    if (thing !== undefined) {
      const it = this.things[thing];
      const [here, there] = [this.edges(it, { x: it.pose.x, y: it.pose.y }), this.edges(it, to)];
      // Whoever is on the way is seen from the first step to the last, unless it is a long way.
      let seen = around(here, there) ?? there;
      const pane = this.pane();
      this.aim = closeUp(seen, 2.5 / it.far, pane);
      // Nobody is cut in two by the edge of the picture. It takes them in, one after another: those of this passage, and others if it need not go much further away for them.
      // Whoever has just been named counts, though they are not to be seen yet: a reader who presses a word further down names several at once.
      const ours = (t: Actor) => t === it || t.part === this.passage || t.then.some((d) => d.done && d.part === this.passage);
      const others = this.things.filter((t, i) => i > ROOM && t !== it && t.called && this.seen(t) && !this.left(t)).sort((a, b) => Number(ours(b)) - Number(ours(a)));
      const cast = [it, ...others.filter(ours)];
      // The built-in books are staged by hand, and may look away from somebody. In a reader's own story, all of a passage are seen together.
      const missed = (t: Actor, aim: Aim) => isCut(this.edges(t, this.bound(t)), aim, pane) || (this.gathers && ours(t) && isAway(this.edges(t, this.bound(t)), aim, pane));
      for (let cut; (cut = others.findIndex((t) => missed(t, this.aim))) >= 0; ) {
        const [t] = others.splice(cut, 1);
        const both = around(seen, this.edges(t, this.bound(t)));
        const aim = both && closeUp(both, nearness(this.aim), pane);
        if (!aim || (!ours(t) && nearness(aim) < nearness(this.aim) * 0.86)) continue;
        [seen, this.aim] = [both, aim];
      }
      // Those of this passage may stand too far apart for that. Then the whole picture is seen.
      const cuts = (aim: Aim) => cast.filter((t) => missed(t, aim)).length;
      if (cuts(this.aim) > cuts(WHOLE)) this.aim = { ...WHOLE };
    }
    const { aim } = this;
    for (const k of ["x", "y", "z"] as const) void this.to(() => this.lean[k], (v) => aim === this.aim && (this.lean[k] = v), aim[k], thing === undefined ? 2.6 : 1.7, inOut);
  }

  private pane(): Pane {
    const Y = 5.4 * Math.max(1, 1.7778 / this.camera.aspect);
    return { page: this.margin.x + this.margin.y / 2, X: Y * this.camera.aspect, Y };
  }
  /** Where something begins and ends, once it is at its place. */
  private edges(t: Actor, to: { x: number; y: number }): Box {
    const size = t.then.findLast((d) => d.done && d.size !== undefined)?.size ?? t.pose.size;
    const at = (edge: number, middle: number, by: number) => middle + (edge - middle) * size + by / 100;
    return [at(t.box[0], t.x, to.x), at(t.box[1], t.y, -to.y), at(t.box[2], t.x, to.x), at(t.box[3], t.y, -to.y)];
  }
  /** It has gone, or is far away. Whoever is only just leaving is still seen off. */
  private left(t: Actor) {
    return t.pose.gone > 0.5 || (t.then.findLast((d) => d.done && d.size !== undefined)?.size ?? t.pose.size) < FAR;
  }

  /** Somebody who is still on the way is seen where they are going. */
  private bound(t: Actor) {
    const [x, y] = t.then.findLast((d) => d.done && d.to)?.to ?? [t.pose.x, t.pose.y];
    return { x, y };
  }

  /** Whoever came back to talk to the reader, and where they go again afterwards. */
  private callers: { t: Actor; there: Deed }[] = [];
  /** The camera goes to somebody on this page, and stays there while they talk. If they had gone, or gone far, they come back for as long. */
  face(part: number, cues: (string | number)[]) {
    this.turnAway();
    for (const cue of cues) {
      const i = this.things.findLastIndex((t) => t.part === part && t.cue === cue);
      const t = this.things[i];
      if (!t) continue;
      const last = <K extends "size" | "turn" | "gone">(k: K) => t.then.findLast((d) => d.done && d[k] !== undefined)?.[k] ?? t.pose[k];
      const { x, y } = this.bound(t);
      const away = last("gone") > 0 || last("size") < FAR;
      if (away) {
        this.callers.push({ t, there: { cue: 0, over: 1.6, to: [x, y], size: last("size"), turn: last("turn"), gone: last("gone") ? 1 : 0 } });
        this.act(t, { cue: 0, over: 1.2, to: [0, 0], size: 1, turn: 0, gone: 0 });
      }
      this.attend(i, away ? undefined : { x, y });
    }
  }
  /** The talk is over, and the whole picture is seen again. */
  turnAway() {
    for (const { t, there } of this.callers) this.act(t, there);
    this.callers = [];
    this.attend();
  }

  /** So many of a passage's words have been read. The picture has grown by as much, and whatever they named comes in. */
  read(part: number, words: number, of: number) {
    this.passage = part;
    const room = this.rooms.find((r) => r.part === part && r.from <= words && words < r.to);
    if (room !== this.room) void this.goInto(room);
    const share = Math.min(1, words / Math.max(1, of));
    const rest = this.things[part];
    const more = share - rest.born;
    if (more > 0) this.to(() => rest.born, (v) => (rest.born = Math.max(rest.born, v)), share, 0.5 + more * 2, outCubic);
    const wash = this.u.uWash.value[part] as THREE.Vector4;
    this.to(() => wash.z, (v) => (wash.z = Math.max(wash.z, v)), this.wide(part) * (0.4 + (SPREAD - 0.4) * share), 1.6, outCubic, 0.5);
    if (share === 1) this.to(() => this.u.uInk.value[part], (v) => (this.u.uInk.value[part] = v), 0, 1.6, inOut, 1);
    // What comes at the same moment comes one after another, but nobody waits long.
    const gap = Math.min(0.22, 1.5 / Math.max(1, this.things.filter((t) => t.part === part && !t.called && t.at <= words).length));
    let late = 0;
    this.things.forEach((t, i) => {
      if (i <= ROOM) return;
      if (t.part === part && !t.called && t.at <= words) {
        t.called = true;
        const delay = late++ * gap;
        if (this.seen(t)) this.attend(i);
        void this.to(() => t.born, (v) => (t.born = v), 1, OPENING, linear, delay);
        void this.to(() => t.ripe, (v) => (t.ripe = v), 1, OPENING, inOut, delay + 0.7);
        void this.wait(delay).then(() => this.things[i] === t && this.onCue("lift"));
      }
      for (const deed of t.then) {
        if ((deed.part ?? t.part) !== part || deed.done || deed.at > words) continue;
        deed.done = true;
        if (this.seen(t)) this.attend(i, this.bound(t));
        this.act(t, deed);
      }
    });
  }
  /** The page goes indoors, into another room, or out again. */
  private async goInto(room?: Stage["rooms"][number]) {
    // The next passage takes place in the same room.
    const stays = !!room && room.walls === this.room?.walls;
    this.room = room;
    if (stays) return;
    const { scene } = this;
    const walls = this.things[ROOM];
    const still = () => scene === this.scene && room?.walls === this.room?.walls;
    if (this.walled) {
      await this.to(() => walls.pose.gone, (v) => still() && (walls.pose.gone = v), 1, LEAVES, linear);
      if (!still()) return;
    }
    this.walled = !!room;
    if (!room) return;
    this.attend();
    this.u.uRoom.value = room.walls;
    Object.assign(walls, { born: 0, ripe: 1, now: this.calm ? undefined : room.live });
    walls.pose.gone = 0;
    void this.to(() => walls.born, (v) => still() && (walls.born = v), 1, 1.3, outCubic);
  }
  /** While the reader is in a room, everything else is away: the world outside, and whoever does not come along. */
  private hide(dt: number) {
    const { room } = this;
    const near = (v: number, to: number) => v + Math.max(-dt / LEAVES, Math.min(dt / LEAVES, to - v));
    const wall = this.sky.uniforms.uWall.value as THREE.Vector4;
    room?.color.forEach((c, i) => wall.setComponent(i, this.inside ? near(wall.getComponent(i), c) : c));
    wall.w = inOut((this.inside = near(this.inside, room ? 1 : 0)));
    this.things.forEach((t, i) => {
      t.hidden = near(t.hidden, i === ROOM || this.seen(t) ? 0 : 1);
    });
  }
  /** It is where the reader is. */
  private seen(t: Actor) {
    const { room } = this;
    if (!room) return true;
    return (t.part === room.part || !!t.guest?.includes(room.part)) && (!t.outside || (!!room.open && t.outside !== "always"));
  }
  /** Something does what the story says it did. */
  private act(t: Actor, { over = 1.6, to, live, ...pose }: Deed) {
    const goal = { ...(to && { x: to[0], y: to[1] }), ...(pose.turn !== undefined && { turn: pose.turn }), ...(pose.size !== undefined && { size: pose.size }), ...(pose.gone !== undefined && { gone: pose.gone }) };
    for (const [k, v] of Object.entries(goal) as [keyof typeof PLACE, number][]) {
      // For someone who reads on quickly, the later deed counts.
      const turn = (t.turns[k] = (t.turns[k] ?? 0) + 1);
      void this.to(() => t.pose[k], (n) => t.turns[k] === turn && (t.pose[k] = n), v, over, k === "gone" ? linear : inOut);
    }
    if (live) this.goOver(t, live);
  }
  private goOver(t: Actor, live?: Live) {
    [t.was, t.now, t.over] = [t.now, live, 0];
    void this.to(() => t.over, (v) => (t.over = v), 1, SOFT, inOut);
  }
  /** The page was turned before its end. What it names comes in at once, and nothing happens to it any more. */
  skip(part: number) {
    for (const t of this.things) {
      t.then = t.then.filter((d) => (d.part ?? t.part) !== part);
      if (t.part !== part || !t.passing) continue;
      t.called = true;
      this.act(t, { cue: 0, over: 0.8, gone: 1 });
    }
    this.read(part, Infinity, 1);
  }
  /** How far colour runs from the middle of a part. */
  private wide(part: number) {
    return Math.min(6.2, Math.max(3.2, this.centers[part].reach / 100 + 1.4));
  }

  /** The last word has been read: colour reaches every corner that nobody has read about. */
  async whole() {
    const { scene } = this;
    this.attend();
    void this.goInto();
    this.to(() => this.u.uPaint.value, (v) => (this.u.uPaint.value = v), 1, 3.2, inOut);
    // The end of the story is seen first. Then everybody goes back to where the picture remembers them.
    await this.wait(CURTAIN);
    if (scene !== this.scene) return;
    for (const t of this.things) {
      t.then = [];
      this.act(t, t.passing ? { cue: 0, over: 1.2, gone: 1 } : { cue: 0, over: 2.4, to: [0, 0], turn: 0, size: 1, gone: 0 });
      if (t.after) this.goOver(t, t.after);
    }
  }

  /** The page is gone: colour drains to ink, and the wind takes the letters. Parts that nobody is asked about leave no trace. */
  async forget(asked: boolean[]) {
    this.attend();
    this.onCue("crumble");
    this.to(() => this.u.uPaint.value, (v) => (this.u.uPaint.value = v), 0, 4.2, drain);
    for (const t of this.things) this.to(() => t.ripe, (v) => (t.ripe = v), 0, 1.6, linear);
    this.u.uWash.value.forEach((w: THREE.Vector4, i: number) => {
      this.to(() => w.z, (v) => (w.z = v), 0, 1.6, linear);
      this.to(() => this.u.uInk.value[i], (v) => (this.u.uInk.value[i] = v), 1, 1.6, linear);
    });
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
        this.to(() => wash.z, (v) => (wash.z = v), this.wide(i), 2.6, outCubic);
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
    this.callers = [];
    this.lean = { x: 0, y: 0, z: 0 };
    this.aim = { x: 0, y: 0, z: 0 };
  }

  private load(id: string, make: () => Buffers) {
    this.recover();
    let b = this.cache.get(id);
    if (!b) {
      if (this.cache.size > 12) this.cache.clear();
      this.cache.set(id, (b = make()));
    }
    this.centers = b.centers;
    this.shown = b;
    [this.rooms, this.room, this.walled, this.inside] = [[], undefined, false, 0];
    this.things = b.things.map((t) => ({ ...t, at: -1, born: 1, ripe: 0, called: true, hidden: 0, turns: {}, then: t.then.map((d) => ({ ...d, at: -1, done: false })), pose: { ...PLACE, gone: t.passing ? 1 : 0 }, now: t.after ?? t.live, over: 1 }));
    b.centers.forEach((c, i) => (this.u.uWash.value[i] as THREE.Vector4).set((c.x - 960) / 100, (540 - c.y) / 100, 0, c.reach / 100));
    if (this.mesh) {
      this.front.remove(this.mesh);
      this.mesh.geometry.dispose();
    }
    this.mesh = this.weave(b);
    this.front.add(this.mesh);
  }

  /** All letters of a scene, ready to be drawn. */
  private weave(b: Pick<Buffers, "count" | "home" | "look" | "misc" | "flow" | "cue">) {
    const g = new THREE.InstancedBufferGeometry();
    const plane = new THREE.PlaneGeometry(1, 1);
    g.index = plane.index;
    g.setAttribute("position", plane.getAttribute("position"));
    g.setAttribute("aHome", new THREE.InstancedBufferAttribute(b.home, 4));
    g.setAttribute("aLook", new THREE.InstancedBufferAttribute(b.look, 4, true));
    g.setAttribute("aMisc", new THREE.InstancedBufferAttribute(b.misc, 4));
    g.setAttribute("aFlow", new THREE.InstancedBufferAttribute(b.flow, 4));
    g.setAttribute("aCue", new THREE.InstancedBufferAttribute(b.cue, 2));
    g.instanceCount = b.count;
    const mesh = new THREE.Mesh(g, this.letters);
    mesh.frustumCulled = false;
    return mesh;
  }

  private to(get: () => number, set: (v: number) => unknown, to: number, time: number, ease: Ease, delay = 0): Promise<void> {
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
    this.lay(this.featured && this.featured !== SHELVES ? this.hung : 1);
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

  /** Moving the pointer parts the letters like leaves. They settle again behind it. Nothing switches this off. */
  private stir(dt: number) {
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

  /** Where something is at this moment: where the story has put it, and what it does there. */
  private moves({ pose, was, now, over }: Actor, t: number) {
    const [x, y, turn = 0, size = 1, gone = 0] = now?.(t) ?? [0, 0];
    const [x0, y0, turn0 = 0, size0 = 1, gone0 = 0] = over < 1 ? (was?.(t) ?? [0, 0]) : [x, y, turn, size, gone];
    const mix = (a: number, b: number) => a + (b - a) * over;
    return [pose.x + mix(x0, x), pose.y + mix(y0, y), pose.turn + mix(turn0, turn), pose.size * mix(size0, size), Math.max(pose.gone, mix(gone0, gone))];
  }

  private frame = (now: number) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
    const ms = this.last ? now - this.last : 16;
    this.last = now;
    // A longer gap is a page in the background or a world being built, not a slow picture.
    if (ms < 250 && this.measured) this.balance(ms);
    else this.frames = [];
    const dt = Math.min(0.05, ms / 1000);
    this.advance(dt);
    const u = this.u;
    const life = dt * this.pace;
    u.uTime.value += life;
    for (let i = 0; i < PARTS; i++) u.uPhase.value[i] += life * this.direction[i];
    this.voice += (this.voiceTarget - this.voice) * Math.min(1, dt * 9);
    u.uVoice.value = this.voice;

    this.stir(dt);
    u.uHurt.value = Math.max(...u.uParts.value.map((p: THREE.Vector4) => p.z));

    const t = u.uTime.value;
    const { lies } = this;
    this.hide(dt);
    this.things.forEach((thing, i) => {
      const [x, y, turn, size, there] = this.moves(thing, t + i * 1.7);
      // It arrives while it opens, and slows down as it gets there.
      const away = this.calm ? 0 : (1 - Math.min(1, thing.born * 0.9)) ** 2;
      (u.uThing.value[i] as THREE.Vector4).set((x + thing.from[0] * away) / 100, -(y + thing.from[1] * away) / 100, -turn, thing.born);
      const [toX, toY] = [thing.fades[0] / thing.far, -thing.fades[1] / thing.far];
      (u.uGone.value[i] as THREE.Vector3).set(Math.max(there, thing.hidden), toX, toY);
      (u.uPivot.value[i] as THREE.Vector4).set(...thing.pivot, size, thing.ripe);
    });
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
    // The painted ground goes with the camera, so that colour stays where the letters are.
    const nearer = CAMERA / this.camera.position.z;
    const [aimX, aimY] = [x * sway * nearer, y * sway * nearer];
    const frame = (u.uFrame.value as THREE.Vector3).set(lies.x * nearer - aimX, lies.y * nearer - aimY, lies.z * nearer);
    // The page lies on top. Whatever the camera does, no paint runs under its words.
    (u.uMargin.value as THREE.Vector3).set((this.margin.x - frame.x) / frame.z, this.margin.y / frame.z, this.margin.z);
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
