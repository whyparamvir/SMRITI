import { ATLAS_SIDE } from "./glyphs";
import { CAMERA, MEMORIES, PARTS, ROOM, ROOMS, SCENERY, THINGS } from "./paint";

/** Atlas pixels per glyph. */
export const CELL = 96;
/** Mip levels for which the ink of each glyph is measured; smaller letters use their whole square. */
export const INK_LEVELS = 5;

/** Side of the table of random numbers behind all noise. A power of two, so it repeats without a seam. */
export const LATTICE = 2048;

/**
 * One random byte per whole-number point. Noise reads this table once where it used to hash four
 * corners, and the texture unit does the blending: the same clouds for a third of the GPU time.
 * Points from -800 up to 1248 are stored, which is where the sheet samples; beyond that it repeats.
 */
export function lattice() {
  const data = new Uint8Array(LATTICE * LATTICE);
  const at = (i: number) => (i < LATTICE - 800 ? i : i - LATTICE);
  const across = Int32Array.from({ length: LATTICE }, (_, x) => Math.imul(at(x), 1597334673));
  for (let y = 0, i = 0; y < LATTICE; y++) {
    const down = Math.imul(at(y), 3812015801);
    for (let x = 0; x < LATTICE; x++, i++) {
      const n = Math.imul(across[x] ^ down, 1597334673);
      data[i] = ((n ^ (n >>> 15)) >>> 0) / 16843009 + 0.5;
    }
  }
  return data;
}

const NOISE = /* glsl */ `
uniform highp sampler2D uLattice;
float hash(vec2 p){ return texelFetch(uLattice, ivec2(p) & ${LATTICE - 1}, 0).r; }
float noise(vec2 p){
  vec2 i = floor(p), f = p - i;
  return textureLod(uLattice, (i + f * f * (3. - 2. * f) + .5) / ${LATTICE}., 0.).r;
}
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
`;

/**
 * How much colour has reached a point of the sheet: 1 is painted, 0 is bare paper.
 * The background and every letter ask the same question, so colour floods across
 * both together, like wet paint across a page.
 */
const WASH = /* glsl */ `
uniform vec4 uWash[${PARTS}];
uniform float uPaint, uClear;
uniform vec3 uMargin;
/** The left of the sheet can stay a bare page, to read from or to remember on: its right edge, how softly it ends, and how far from it the scenery is still thin. */
float blank(vec2 p, float edge){
  return uClear * smoothstep(uMargin.x, uMargin.x - uMargin.y, p.x + edge * .35 * uMargin.y);
}
/** The ragged outline of a wash. */
float ragged(vec2 p){ return (fbm(p * .55 + 3.) - .5) * 2.6 + (noise(p * 3.1) - .5) * .5; }
/** The same outline without its finest teeth, for letters, which are larger than those. */
float roughly(vec2 p){ p = p * .55 + 3.; return (.5 * noise(p) + .25 * noise(p * 2.03 + 17.1) - .39) * 2.6; }
float painted(vec2 p, float edge){
  float all = smoothstep(-.35, .35, uPaint * 3.4 - 1.7 + edge * .55 + p.y * .1 * (1. - uPaint));
  if (uPaint <= .001) all = 0.;
  if (uPaint >= .999) all = 1.;
  for (int i = 0; i < ${MEMORIES}; i++) {
    float r = uWash[i].z;
    if (r > .001) all = max(all, smoothstep(r, r - 1.1, length((p - uWash[i].xy) * vec2(1., 1.18)) + edge) * smoothstep(0., .8, r));
  }
  return all * (1. - blank(p, edge));
}
`;

export const letterVertex = /* glsl */ `
precision highp float;
precision highp int;
in vec3 position;
in vec4 aHome;   // x, y, z, size
in vec4 aLook;   // r, g, b, alpha
in vec4 aMisc;   // rotation, glyph, part, sway
in vec4 aFlow;   // dx, dy, speed, glow
in vec2 aCue;    // thing, with a fraction that says which room, and its turn in the painting
uniform mat4 viewMatrix, projectionMatrix;
uniform float uTime, uVoice, uKeep, uFade;
uniform vec4 uParts[${PARTS}];   // formed, gone, wrong, flash
uniform vec4 uPlace[${PARTS}];   // offset, scale
uniform float uPhase[${PARTS}];
/** What a thing is doing: how far it has moved and turned, and how much of it is painted. Then its middle, its size, and how much colour it has of its own. */
uniform vec4 uThing[${THINGS}];
uniform vec4 uPivot[${THINGS}];
/** How much of a thing has vanished, and the side it begins with. */
uniform vec3 uGone[${THINGS}];
/** Which room the reader is in. */
uniform float uRoom;
/** 1 while someone reads, and the picture is painted word by word. */
uniform float uBrush;
uniform float uHurt;
/** 1 for someone who asked for less motion: nothing crosses the screen. */
uniform float uCalm;
uniform vec4 uHand;   // where the reader's hand is, how strongly it stirs, and which way it moves
uniform float uInk[${PARTS}];
uniform float uVital[${PARTS}];
uniform vec4 uPage;              // where the page lies: centre, size
uniform highp sampler2D uInkBox; // per glyph and mip level: left, right, bottom, top of its ink
uniform float uHeight;           // of the picture, in pixels
out vec2 vUv;
out vec4 vColor;
out float vGlow;
${NOISE}
${WASH}
float h11(float n){ return fract(sin(n) * 43758.5453123); }
vec3 drift(vec3 p, float t){
  return vec3(sin(p.y * .9 + t * .6 + p.z), cos(p.x * .7 - t * .5), sin(p.x * .5 + p.y * .6 + t * .4));
}
void main(){
  // Most branches below only skip work that would add nothing: a settled letter costs very little.
  gl_Position = vec4(2., 2., 2., 1.);
  int thing = int(aCue.x + .5);
  vec3 gone = uGone[thing];
  if (gone.x > .999 || (thing == ${ROOM} && abs(aCue.x - ${ROOM}. - uRoom / ${2 * ROOMS}.) > .01)) return;
  float id = float(gl_InstanceID);
  int part = int(aMisc.z + .5);
  // A globe on the shelf is small. It needs fewer letters, a little larger, and none at all while it is out of sight.
  float full = smoothstep(.14, .5, uPlace[part].w);
  if (uPlace[part].w < .001 || h11(id * .517) > uKeep * mix(.4, 1., full)) return;
  float h1 = h11(id * .1231 + 1.), h2 = h11(id * .3177 + 2.), h3 = h11(id * .7151 + 3.), h4 = h11(id * .9113 + 4.);
  vec4 st = uParts[part];
  vec3 home = aHome.xyz;
  float alpha = aLook.a * uFade, size = aHome.w;

  // How far this letter has formed, and how far the wind has taken it.
  // A few letters stay, mostly those of the dark contours, as the outline of what was here.
  float f = clamp(st.x * 1.7 - h1 * .5 - h2 * .2, 0., 1.);
  // While someone reads, a thing opens at its word, and the rest of the part follows the brush.
  vec4 move = uThing[thing];
  bool brushed = uBrush > 0. && part < ${MEMORIES};
  if (brushed) {
    float wet = thing < ${PARTS} ? .07 : .6;
    f = min(f, clamp((move.w * (1. + wet) - aCue.y) / wet, 0., 1.));
  }
  float stays = step(h4, mix(.38, .09, smoothstep(.07, .16, dot(aLook.rgb, vec3(.3, .59, .11)))));
  float g = clamp(st.y * 1.9 - (.45 - aHome.x * .045) - h1 * .45, 0., 1.) * (1. - stays);
  float loose = smoothstep(.35, 1., g);
  alpha *= smoothstep(0., .1, f) * mix(1., h3 < .07 ? .5 : 0., loose) * mix(1., .42, stays * smoothstep(.2, 1., st.y));
  // The scenery thins out towards the page, so that it has no edge once the page is gone.
  if (part == ${SCENERY} && uMargin.z > 0.) alpha *= smoothstep(uMargin.x, uMargin.x + uMargin.z, aHome.x + .3 + (h2 - .5) * 1.8);
  if (alpha < .01) return;

  // Fewer lamps that evening: a negative speed marks a lamp that goes out as the last part comes.
  if (aFlow.z < 0.) alpha *= 1. - .94 * smoothstep(0., .3, uParts[5].x * (1. - uParts[5].y) * 1.3 + .6 * (1. + aFlow.z));

  // Living motion: currents carry letters along, leaves sway.
  if (aFlow.z > 0.) {
    float k = fract(h3 + uPhase[part] * aFlow.z);
    home.xy += aFlow.xy * (k - .5);
    alpha *= smoothstep(0., .16, k) * smoothstep(1., .84, k);
  }
  home.xy += aMisc.w * .045 * vec2(sin(uTime * .8 + home.x * .7 + h1 * 6.), cos(uTime * .65 + home.y * .8 + h2 * 6.));

  // Every thing has a life of its own: it walks in, breathes, swims or flies.
  vec4 pivot = uPivot[thing];
  vec2 arm = (home.xy - pivot.xy) * pivot.z;
  float leaves = 0.;
  if (gone.x > 0.) {
    float side = dot(gone.yz, gone.yz) > 0. ? dot((aHome.xy - pivot.xy), gone.yz) + (h1 - .5) * .3 : h1 * 2. - 1.;
    leaves = smoothstep(-.22, .05, side - 1.25 + 2.55 * gone.x);
    alpha *= 1. - leaves;
  }
  home.xy = pivot.xy + move.xy + vec2(cos(move.z) * arm.x - sin(move.z) * arm.y, sin(move.z) * arm.x + cos(move.z) * arm.y);
  size *= pivot.z;

  // Forming: a thing is painted where it stands, from its middle outwards. What is remembered lifts off the lines of a page.
  vec3 pos = home;
  float turn = aMisc.x + move.z;
  if (uCalm > 0.) alpha *= f;
  if (f < 1. && uCalm < 1.) {
    float fe = 1. - pow(1. - f, 3.);
    vec3 page = brushed ? mix(home, vec3(pivot.xy + move.xy, home.z), thing < ${PARTS} ? 0. : .3) + vec3(h2 - .5, h3 - .5, .3) * .7 : vec3(uPage.x + (h2 - .5) * uPage.z, uPage.y + (floor(h3 * 7.) / 6. - .5) * uPage.w, 1.5);
    pos = mix(page, home, fe) + drift(home * .8 + h4 * 5., uTime + h1 * 9.) * f * (1. - f) * (brushed ? .9 : mix(3.4, 1., uCalm));
    turn += (1. - fe) * (h4 - .5) * 9.;
    size *= mix(.6, 1., fe);
  }

  // What vanishes goes like smoke.
  if (leaves > 0.) pos += drift(home * 1.3, uTime * .8 + h2 * 6.) * leaves * .55 + vec3(0., .5 * leaves * leaves, 0.);

  // Forgetting: the edge facing the wind goes first.
  if (g > 0. && uCalm < 1.) {
    vec3 far = vec3((h2 - .5) * 25. + 2., (h3 - .5) * 15., (h1 - .5) * 11. - 1.5) + drift(aHome.xyz, uTime * .35 + h1 * 20.) * .8;
    vec3 blown = pos + vec3(1., .42, .25) * g * g * (3. + 6. * h2) + drift(pos, uTime * 1.2 + h3 * 8.) * g * 1.3;
    pos = mix(blown, far, smoothstep(.45, 1., g));
    turn += g * (h4 - .5) * 11.;
    size *= 1. + g * .25;
  }

  // Breath of the voice, and the ring that runs through a part as it lands.
  if (uVoice > 0. && uCalm < 1.) pos += drift(home * 2.3, uTime * 5.) * uVoice * (.03 + .12 * loose);
  if (st.w > 0. && uCalm < 1.) pos.xy += normalize(aHome.xy - uWash[part].xy + .001) * st.w * st.w * .16 * (h1 + .3);

  // Fading in the sky: colder, thinner, unravelling.
  float dim = 1. - uVital[part];
  if (dim > 0.) {
    pos.xy += vec2(1., .5) * dim * step(h1, .3) * h2 * h2 * 2.2 + drift(home, uTime * .3).xy * dim * .06;
    alpha *= mix(1., .5 + .14 * sin(uTime * 2.3 + float(part) * 2.) , dim) * (1. - dim * step(h1, .3) * .5);
  }

  // Colour
  vec3 c = aLook.rgb;
  float light = dot(c, vec3(.3, .59, .11));
  float dry = 0.;
  if (uPaint < .999 || uClear > .001) {
    if (uInk[part] > 0. && pivot.w < 1.) dry = min(uInk[part], 1. - painted(home.xy, roughly(home.xy))) * (1. - pivot.w);
    vec2 seen = aHome.xy;
    if (brushed) {
      // In a close-up, what is nearer than the sheet is seen elsewhere. The page covers it where it is seen.
      vec3 eye = -transpose(mat3(viewMatrix)) * viewMatrix[3].xyz;
      vec3 lies = pos * uPlace[part].w + uPlace[part].xyz;
      seen = eye.xy + (lies.xy - eye.xy) * eye.z / (eye.z - lies.z);
    }
    float gap = blank(seen, 0.);
    alpha *= 1. - gap * (brushed ? 1. : .93);
    dry = max(dry, gap);
    vec3 ink = mix(vec3(.075, .09, .105), vec3(.56, .575, .55), smoothstep(.05, 1., light));
    // Pale scenery, such as the sheet a drawing was made on, stays pale: ink never darkens blank paper.
    if (part == ${SCENERY}) ink = mix(ink, vec3(.985, .965, .92), smoothstep(.78, .87, light));
    c = mix(c, ink, dry * (1. - st.z));
    alpha *= mix(1., aFlow.z > 0. ? .4 : .9, dry);
    // On bare paper the scenery is only a memory, and it leaves room for the reader's words.
    if (part == ${SCENERY}) alpha *= mix(1., .36 * smoothstep(-6.4, -1.2, aHome.x), dry);
  }
  if (st.z > 0.) {
    // Three reds, from dried blood to rose, so a face or a bar can still be read in a broken part.
    vec3 hurt = light < .5 ? mix(vec3(.20, .0, .03), vec3(.70, .06, .07), light * 2.) : mix(vec3(.70, .06, .07), vec3(1., .60, .47), light * 2. - 1.);
    c = mix(c, hurt, st.z);
    pos.y -= st.z * h1 * h1 * h1 * (.4 + .25 * sin(uTime + h2 * 6.));
    turn += st.z * step(.62, h2) * (h4 - .5) * 2.6;
  }
  // The rest of the world dims around a broken part, so nobody needs to see red to find it.
  c *= 1. - uHurt * (1. - st.z) * (1. - dry) * .55;
  c = mix(c, vec3(1., .86, .5), st.w * (.45 + .4 * h2));
  // Paint that is still wet shines a little.
  if (brushed) c = mix(mix(c, vec3(1., .88, .58), .45), c, smoothstep(.2, .9, f));
  c = mix(c, vec3(.55, .65, .9) * (light + .15), dim * .75);

  pos = pos * uPlace[part].w + uPlace[part].xyz;
  size *= uPlace[part].w * 1.32 * mix(1.4, 1., full);
  if (uHand.z > .003) {
    vec3 seen = (viewMatrix * vec4(pos, 1.)).xyz;
    vec2 away = seen.xy / -seen.z * ${CAMERA}. - uHand.xy;
    float stirred = exp(-dot(away, away) * .8) * uHand.z;
    pos.xy += (normalize(away + .001) * (.15 + h1 * h1 * 1.5) + vec2(cos(uHand.w), sin(uHand.w)) * h2 * .7) * stirred;
    pos.z += stirred * h3 * 1.2;
    turn += stirred * (h4 - .5) * 5.;
    c = mix(c, vec3(1., .82, .42), stirred * dry * h2 * .85);
  }

  float depth = -(viewMatrix * vec4(pos, 1.)).z;
  alpha *= smoothstep(.6, 2.5, depth);
  if (alpha < .01) return;

  // Cut the quad to the ink of its glyph at the mip level it will be read from: empty corners are not drawn.
  float glyph = floor(aMisc.y + .5);
  float level = log2(${CELL}. * depth / (size * projectionMatrix[1][1] * uHeight * .5)) - .9;
  vec4 ink = level < ${INK_LEVELS}. - .3 ? texelFetch(uInkBox, ivec2(int(glyph), int(max(0., level + .2))), 0) : vec4(0., 1., 0., 1.);
  vec2 corner = vec2(position.x < 0. ? ink.x : ink.y, position.y < 0. ? ink.z : ink.w);

  float s = sin(turn), k = cos(turn);
  vec2 q = (corner - .5) * size;
  gl_Position = projectionMatrix * (viewMatrix * vec4(pos + vec3(k * q.x - s * q.y, s * q.x + k * q.y, 0.), 1.));

  vec2 cell = vec2(mod(glyph, ${ATLAS_SIDE}.), floor(glyph / ${ATLAS_SIDE}.));
  vUv = (cell + vec2(corner.x, 1. - corner.y)) / ${ATLAS_SIDE}.;
  vColor = vec4(c, alpha);
  vGlow = max(aFlow.w * (1. - dry) * (1. - st.z), st.w * .5);
}
`;

export const letterFragment = /* glsl */ `
precision highp float;
uniform sampler2D uAtlas;
in vec2 vUv;
in vec4 vColor;
in float vGlow;
out vec4 color;
void main(){
  float a = smoothstep(.08, .82, texture(uAtlas, vUv, -.9).r) * vColor.a;
  if (a < .004) discard;
  color = vec4(vColor.rgb * a * (1. + vGlow * .5), a * (1. - vGlow * .75));
}
`;

export const skyVertex = /* glsl */ `
in vec3 position;
out vec2 vUv;
void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }
`;

/**
 * The sheet itself never moves, so its slow noise is worked out once per window size:
 * the ragged outline in two bytes, then where the paper is stained and where it is grey.
 */
export const paperFragment = /* glsl */ `
precision highp float;
in vec2 vUv;
out vec4 color;
uniform float uAspect;
${NOISE}
${WASH}
void main(){
  vec2 p = (vUv - .5) * vec2(10.8 * uAspect, 10.8);
  float edge = clamp(ragged(p) / 4. + .5, 0., 1.) * 255.;
  color = vec4(floor(edge) / 255., fract(edge), smoothstep(.35, .78, fbm(p * .3 + 9.)), smoothstep(.5, .85, fbm(p * .22 + 31.)));
}
`;

/** The ground every world is painted on: deep space, coloured sky, or old paper. */
export const skyFragment = /* glsl */ `
precision highp float;
in vec2 vUv;
out vec4 color;
uniform float uTime, uVoid, uAspect;
uniform vec3 uSky[4];
uniform vec3 uGround[2];
uniform float uHorizon;
uniform vec2 uShift;
/** Where the sheet lies on the screen: its middle, and its size. */
uniform vec3 uFrame;
uniform sampler2D uPaper;
uniform float uHurt;
/** The dark of a room, and how far the reader is inside it. */
uniform vec4 uWall;
${NOISE}
${WASH}
vec3 scenery(vec2 p, vec2 q, float n){
  float deep = uHorizon - q.y, land = smoothstep(-.06, .1, deep);
  vec3 c = vec3(0.);
  if (land < 1.) {
    float up = clamp(p.y / 10.8 + .5 + (n - .5) * .22, 0., 1.);
    c = up > .62 ? mix(uSky[1], uSky[0], smoothstep(.62, 1., up)) : up > .44 ? mix(uSky[2], uSky[1], smoothstep(.44, .62, up)) : mix(uSky[3], uSky[2], smoothstep(.27, .44, up));
    c *= .5 + .16 * fbm(q * vec2(.8, 5.));
  }
  if (land > 0.) c = mix(c, mix(uGround[0], uGround[1], smoothstep(-.2, 2.4, deep + n * .8 - .4)) * (.42 + .22 * fbm(q * vec2(.7, 6.) + uTime * .03)), land);
  return c * mix(.62, 1., smoothstep(-9., 1., p.x));
}
void main(){
  vec2 screen = (vUv - .5) * vec2(10.8 * uAspect, 10.8);
  vec2 p = (screen - uFrame.xy) / uFrame.z;
  vec2 q = p + uShift;
  float wet = 1., n = 0.;
  if (uVoid < 1. && (uPaint < .999 || uClear > 0.)) {
    vec2 edge = texelFetch(uPaper, ivec2(gl_FragCoord.xy), 0).rg;
    wet = max(painted(p, (edge.x + edge.y / 255. - .5) * 4.), step(.999, uVoid));
  }
  // Bare paper has no clouds.
  if (wet > 0. || uVoid > 0.) n = fbm(q * .42 + uTime * .012);
  vec3 c = vec3(0.);
  if (wet > 0. && uVoid < 1.) c = scenery(p, q, n) * (1. - .5 * uHurt);
  if (uWall.w > 0.) {
    c = mix(c, uWall.rgb * (.7 + .5 * n), uWall.w);
    wet = max(wet, uWall.w * (1. - blank(p, 0.)));
  }
  if (wet < .999) {
    vec2 marks = texture(uPaper, vUv + uShift / vec2(10.8 * uAspect, 10.8)).ba;
    float fibre = noise(q * vec2(3., 90.)) * .5 + noise(q * vec2(80., 4.)) * .5;
    // Where words are read, the paper is calm.
    marks *= 1. - .8 * smoothstep(-1.5, -3., p.x);
    vec3 paper = mix(vec3(.885, .838, .738), vec3(.70, .66, .585), marks.x);
    paper = mix(paper, vec3(.63, .64, .62), marks.y * .5) * (.965 + .05 * fibre);
    // Pigment gathers at the drying edge of a wash.
    float rim = wet * (1. - wet) * 4.;
    c = mix(paper, c, wet) * (1. - rim * .3);
  }
  if (uVoid > 0.) {
    float r = length((screen - vec2(0., .6)) * vec2(.8, 1.));
    c = mix(c, mix(vec3(.135, .2, .43), vec3(.013, .022, .075), smoothstep(0., 9.5, r + (n - .5) * 3.)), uVoid);
  }
  color = vec4(c, 1.);
}
`;

export const blurFragment = /* glsl */ `
precision highp float;
in vec2 vUv;
out vec4 color;
uniform sampler2D uMap;
uniform vec2 uStep;
uniform float uBright;
void main(){
  vec3 s = vec3(0.);
  float w = 0.;
  for (int i = -5; i <= 5; i++) {
    float k = exp(-float(i * i) * .09);
    vec3 c = texture(uMap, vUv + uStep * float(i)).rgb;
    if (uBright > 0.) c *= smoothstep(.62, 1.15, max(c.r, max(c.g, c.b)) + (max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b))) * .22);
    s += c * k; w += k;
  }
  color = vec4(s / w, 1.);
}
`;

export const finalFragment = /* glsl */ `
precision highp float;
in vec2 vUv;
out vec4 color;
uniform sampler2D uMap, uBlur;
uniform float uTime, uBloom, uAspect;
uniform vec2 uSize;
${NOISE}
void main(){
  vec3 c = texture(uMap, vUv).rgb;
  c += texture(uBlur, vUv).rgb * uBloom;
  vec2 d = (vUv - .5) * vec2(uAspect / 1.78, 1.);
  c *= 1. - smoothstep(.42, .98, length(d)) * .5;
  // Grain of hand-made paper, fixed to the sheet, plus the slightest shimmer.
  vec2 g = vUv * uSize;
  float grain = noise(g * .72) * .6 + hash(floor(g) + floor(uTime * 8.)) * .4;
  c += (grain - .5) * .052;
  color = vec4(c, 1.);
}
`;
