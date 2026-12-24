import * as THREE from "three";
import type { World } from "@/lib/types";
import { makeAtlas, type Fonts } from "./glyphs";
import { CAMERA, hex, PARTS, SCENERY, type Buffers } from "./paint";
import { MOODS, skyScene, worldScene } from "./scenes";
import { blurFragment, finalFragment, letterFragment, letterVertex, skyFragment, skyVertex } from "./shaders";

type Ease = (t: number) => number;
const outCubic: Ease = (t) => 1 - Math.pow(1 - t, 3);
const inOut: Ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Hangs back, then rushes. */
const rush: Ease = (t) => t * t * t * t;
const linear: Ease = (t) => t;

type Tween = { t: number; time: number; delay: number; ease: Ease; from: number; to: number; get: () => number; set: (v: number) => void; done: () => void; began: boolean };
export type Cue = "lift" | "hush" | "land" | "crumble" | "break" | "mend" | "alive";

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
  private lift = 0;
  private pace = 1;
  private slow = 0;
  private ratio: number;
  private direction = new Array<number>(PARTS).fill(1);
  private centers: Buffers["centers"] = [];
  private mesh: THREE.Mesh | null = null;
  private targets: THREE.WebGLRenderTarget[] = [];
  private letters: THREE.RawShaderMaterial;
  private sky: THREE.RawShaderMaterial;
  private blur: THREE.RawShaderMaterial;
  private final: THREE.RawShaderMaterial;
  private screen: THREE.Mesh;
  private cache = new Map<string, Buffers>();
  private disposed = false;
  /** True while the title is on screen and the first emblem stands aside for it. */
  private hero = false;
  private calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  onCue: (cue: Cue) => void = () => {};
  /** Frames per second, smoothed. Read by the tests and by the quality control. */
  fps = 60;

  private constructor(
    private canvas: HTMLCanvasElement,
    atlas: THREE.Texture,
  ) {
    THREE.ColorManagement.enabled = false;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", alpha: false });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.autoClear = false;
    this.ratio = Math.min(devicePixelRatio || 1, 1.5);
    const vec4s = () => Array.from({ length: PARTS }, () => new THREE.Vector4());
    const shared = { uTime: { value: 0 }, uPaint: { value: 0 }, uClear: { value: 0 }, uWash: { value: vec4s() }, uAspect: { value: 1.78 } };
    const raw = (vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
      new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.letters = raw(letterVertex, letterFragment, {
      ...shared,
      uAtlas: { value: atlas },
      uVoice: { value: 0 },
      uKeep: { value: 1 },
      uFade: { value: 0 },
      uParts: { value: vec4s() },
      uPlace: { value: vec4s().map((v) => v.set(0, 0, 0, 1)) },
      uPhase: { value: new Array(PARTS).fill(0) },
      uInk: { value: new Array(PARTS).fill(1) },
      uVital: { value: new Array(PARTS).fill(1) },
      uPage: { value: new THREE.Vector4(-6.4, 0.2, 5, 3) },
    });
    Object.assign(this.letters, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    this.sky = raw(skyVertex, skyFragment, { ...shared, uVoid: { value: 1 }, uShift: { value: new THREE.Vector2() }, uSky: { value: MOODS.dusk.sky.map((c) => new THREE.Vector3(...hex(c))) }, uGround: { value: MOODS.dusk.ground.map((c) => new THREE.Vector3(...hex(c))) }, uHorizon: { value: -2.7 } });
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
    cancelAnimationFrame(this.raf);
    removeEventListener("resize", this.resize);
    removeEventListener("pointermove", this.move);
    this.targets.forEach((t) => t.dispose());
    this.mesh?.geometry.dispose();
    this.renderer.dispose();
  }

  // ---- what the app can ask for ----

  /** Shows all worlds as emblems hanging in space. */
  async showSky(worlds: World[], vitality: number[], focus: number, title = false) {
    this.hero = title;
    await this.fade(0, this.mesh ? 0.7 : 0);
    if (this.disposed) return;
    this.reset();
    this.load(`sky:${worlds.map((w) => w.id).join()}`, () => skyScene(worlds));
    for (let i = 0; i < PARTS; i++) {
      this.part(i).set(1, 0, 0, 0);
      this.u.uInk.value[i] = 0;
      this.u.uVital.value[i] = i === SCENERY ? 1 : (vitality[i] ?? 1);
    }
    this.sky.uniforms.uVoid.value = 1;
    this.final.uniforms.uRead.value = 0;
    this.place(focus, worlds.length, true);
    this.dolly = -2.5;
    this.to(() => this.dolly, (v) => (this.dolly = v), 0, 2.6, outCubic);
    await this.fade(1, 1.4);
  }

  /** Brings one emblem to the middle; its neighbours wait at the sides. */
  focus(i: number, count: number) {
    this.hero = false;
    this.place(i, count, false);
  }

  private place(i: number, count: number, now: boolean) {
    for (let p = 0; p < SCENERY; p++) {
      const place = this.u.uPlace.value[p] as THREE.Vector4;
      const d = p - i;
      const shown = p < count && Math.abs(d) < 3 && !(this.hero && d);
      const goal = new THREE.Vector4(
        d !== 0 ? Math.sign(d) * (2.6 + Math.abs(d) * 7.4) : this.hero ? 3.1 : 0,
        d !== 0 ? 1.5 : this.hero ? 0.1 : 1.12,
        d !== 0 ? -4 - Math.abs(d) * 2 : 0,
        !shown ? 0.0001 : d !== 0 ? 0.7 : this.hero ? 0.98 : 0.8,
      );
      if (now) place.copy(goal);
      else {
        const from = place.clone();
        this.to(() => 0, (v) => place.lerpVectors(from, goal, v), 1, 1.15, inOut);
      }
    }
  }

  /** Dives into a world. In `read` it starts bare; in `recall` it starts already forgotten. */
  async enter(world: World, mode: "read" | "recall") {
    this.to(() => this.dolly, (v) => (this.dolly = v), 7, 1.3, rush);
    await this.fade(0, 1.2);
    if (this.disposed) return;
    this.reset();
    this.load(`world:${world.id}`, () => worldScene(world));
    const mood = MOODS[world.mood];
    mood.sky.forEach((c, i) => (this.sky.uniforms.uSky.value[i] as THREE.Vector3).set(...hex(c)));
    mood.ground.forEach((c, i) => (this.sky.uniforms.uGround.value[i] as THREE.Vector3).set(...hex(c)));
    this.sky.uniforms.uHorizon.value = (540 - mood.horizon) / 100;
    const lost = mode === "recall";
    for (let i = 0; i < PARTS; i++) {
      (this.u.uPlace.value[i] as THREE.Vector4).set(0, 0, 0, 1);
      this.u.uVital.value[i] = 1;
      this.u.uInk.value[i] = 1;
      this.part(i).set(lost || i === SCENERY ? 1 : 0, lost && i !== SCENERY ? 1 : 0, 0, 0);
    }
    this.u.uPaint.value = lost ? 0 : 1;
    this.u.uClear.value = lost ? 1 : 0;
    this.sky.uniforms.uVoid.value = 1;
    this.dolly = -5;
    this.to(() => this.dolly, (v) => (this.dolly = v), 0, 3, outCubic);
    this.to(() => this.sky.uniforms.uVoid.value, (v) => (this.sky.uniforms.uVoid.value = v), 0, 2.2, inOut);
    this.to(() => this.final.uniforms.uRead.value, (v) => (this.final.uniforms.uRead.value = v), lost ? 0 : 1, 2, linear);
    await this.fade(1, 1.5);
  }

  /** Letters leave the page and become what it describes. */
  async build(i: number) {
    this.onCue("lift");
    const p = this.part(i);
    await this.to(() => p.x, (v) => (p.x = v), 1, 3.4, linear);
  }

  /** The page is gone: colour drains to ink, and the wind takes the letters. */
  async forget(parts: number) {
    this.onCue("crumble");
    this.to(() => this.final.uniforms.uRead.value, (v) => (this.final.uniforms.uRead.value = v), 0, 2, linear);
    this.to(() => this.u.uPaint.value, (v) => (this.u.uPaint.value = v), 0, 4.2, inOut);
    this.to(() => this.u.uClear.value, (v) => (this.u.uClear.value = v), 1, 3, inOut, 1.2);
    await Promise.all(
      Array.from({ length: parts }, (_, i) => {
        const p = this.part(i);
        p.x = 1;
        return this.to(() => p.y, (v) => (p.y = v), 1, 4.4, linear, 1.3 + (parts - 1 - i) * 0.35);
      }),
    );
  }

  /** A held breath, then everything rushes home. */
  async restore(indices: number[]) {
    if (!indices.length) return;
    this.onCue("hush");
    this.to(() => this.pace, (v) => (this.pace = v), 0.02, 0.25, outCubic);
    await this.wait(0.75);
    await Promise.all(
      indices.map(async (i, n) => {
        const p = this.part(i);
        await this.to(() => p.y, (v) => (p.y = v), 0, 1.15, rush, n * 0.42);
        if (this.disposed) return;
        this.pace = 1;
        this.direction[i] = 1;
        this.onCue("land");
        p.w = 1;
        this.to(() => p.w, (v) => (p.w = v), 0, 1.5, outCubic);
        this.to(() => p.z, (v) => (p.z = v), 0, 0.7, outCubic);
        const wash = this.u.uWash.value[i] as THREE.Vector4;
        this.to(() => wash.z, (v) => (wash.z = v), Math.min(6.2, Math.max(3.2, this.centers[i].reach / 100 + 1.4)), 2.6, outCubic);
        this.to(() => this.u.uInk.value[i], (v) => (this.u.uInk.value[i] = v), 0, 1.4, outCubic);
        this.dolly = 0.34;
        this.to(() => this.dolly, (v) => (this.dolly = v), 0, 1.3, outCubic);
      }),
    );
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
    const p = this.part(i);
    this.direction[i] = 1;
    await this.to(() => p.z, (v) => (p.z = v), 0, 1.1, outCubic);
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

  /** For checks in the browser. */
  stats() {
    const g = this.mesh?.geometry as THREE.InstancedBufferGeometry | undefined;
    return { fps: Math.round(this.fps), letters: g?.instanceCount ?? 0, keep: this.u.uKeep.value as number, ratio: this.ratio };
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
  }

  private load(id: string, make: () => Buffers) {
    let b = this.cache.get(id);
    if (!b) {
      if (this.cache.size > 6) this.cache.clear();
      this.cache.set(id, (b = make()));
    }
    this.centers = b.centers;
    b.centers.forEach((c, i) => (this.u.uWash.value[i] as THREE.Vector4).set((c.x - 960) / 100, (540 - c.y) / 100, 0, 0));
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
    if (this.calm) time *= 0.6;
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
    this.targets = [target(W, H), target(W >> 2, H >> 2), target(W >> 2, H >> 2)];
    this.final.uniforms.uSize.value.set(W, H);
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
    this.fps += (1000 / Math.max(1, ms) - this.fps) * 0.04;
    this.slow = this.fps < 34 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow < 90) return;
    this.slow = 0;
    this.fps = 45;
    if (this.ratio > 0.8) {
      this.ratio = Math.max(0.75, this.ratio * 0.8);
      this.resize();
    } else this.u.uKeep.value = Math.max(0.45, this.u.uKeep.value * 0.85);
  }

  private frame = (now: number) => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
    const ms = this.last ? now - this.last : 16;
    this.last = now;
    if (ms < 250) this.balance(ms);
    const dt = Math.min(0.05, ms / 1000);
    this.advance(dt);
    const u = this.u;
    const life = dt * this.pace;
    u.uTime.value += life * (this.calm ? 0.35 : 1);
    for (let i = 0; i < PARTS; i++) u.uPhase.value[i] += life * this.direction[i];
    this.voice += (this.voiceTarget - this.voice) * Math.min(1, dt * 9);
    u.uVoice.value = this.voice;

    const t = u.uTime.value;
    const sway = this.calm ? 0 : 1;
    this.look.x += (this.pointer.x * sway - this.look.x) * dt * 1.6;
    this.look.y += (this.pointer.y * sway - this.look.y) * dt * 1.6;
    this.camera.position.set(this.look.x * 0.55 + Math.sin(t * 0.11) * 0.22 * sway, -this.look.y * 0.32 + Math.sin(t * 0.083) * 0.12 * sway + this.lift * 0.12, CAMERA - this.dolly + this.lift * 0.35);
    this.camera.lookAt(this.look.x * 0.12, 0, -2);
    this.camera.updateMatrixWorld();
    this.sky.uniforms.uShift.value.set(this.look.x * 0.12, -this.look.y * 0.08);
    this.draw();
  };

  private draw() {
    const r = this.renderer;
    const [main, a, b] = this.targets;
    r.setRenderTarget(main);
    r.render(this.back, this.flat);
    r.render(this.front, this.camera);
    const pass = (m: THREE.RawShaderMaterial, to: THREE.WebGLRenderTarget | null) => {
      this.screen.material = m;
      r.setRenderTarget(to);
      r.render(this.quad, this.flat);
    };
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
    this.final.uniforms.uBloom.value = 0.05 + 0.3 * dark;
    this.final.uniforms.uMap.value = main.texture;
    this.final.uniforms.uBlur.value = b.texture;
    pass(this.final, null);
  }
}
