import { ATLAS_SIDE } from "./glyphs";
import { PARTS } from "./paint";

const NOISE = /* glsl */ `
// Whole-number hashing: float hashes round differently between cells and leave square seams.
float hash(vec2 p){
  uvec2 q = uvec2(ivec2(p)) * uvec2(1597334673u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334673u;
  return float(n ^ (n >> 15)) / 4294967295.;
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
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
/** While the reader is remembering, the left of the sheet stays a blank page to write on. */
float blank(vec2 p, float edge){
  return uClear * smoothstep(-2.3, -3.6, p.x + edge * .35) * smoothstep(-3.35, -2.85, p.y + edge * .1);
}
float painted(vec2 p){
  float edge = (fbm(p * .55 + 3.) - .5) * 2.6 + (noise(p * 3.1) - .5) * .5;
  float all = smoothstep(-.35, .35, uPaint * 3.4 - 1.7 + edge * .55 + p.y * .1 * (1. - uPaint));
  if (uPaint <= .001) all = 0.;
  if (uPaint >= .999) all = 1.;
  for (int i = 0; i < ${PARTS}; i++) {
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
uniform mat4 viewMatrix, projectionMatrix;
uniform float uTime, uVoice, uKeep, uFade;
uniform vec4 uParts[${PARTS}];   // formed, gone, wrong, flash
uniform vec4 uPlace[${PARTS}];   // offset, scale
uniform float uPhase[${PARTS}];
uniform float uInk[${PARTS}];
uniform float uVital[${PARTS}];
uniform vec4 uPage;              // where the page lies: centre, size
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
  float id = float(gl_InstanceID);
  float h1 = h11(id * .1231 + 1.), h2 = h11(id * .3177 + 2.), h3 = h11(id * .7151 + 3.), h4 = h11(id * .9113 + 4.);
  int part = int(aMisc.z + .5);
  vec4 st = uParts[part];
  vec3 home = aHome.xyz;
  float alpha = aLook.a, size = aHome.w, rot = aMisc.x;

  // Living motion: currents carry letters along, leaves sway.
  if (aFlow.z > 0.) {
    float k = fract(h3 + uPhase[part] * aFlow.z);
    home.xy += aFlow.xy * (k - .5);
    alpha *= smoothstep(0., .16, k) * smoothstep(1., .84, k);
  }
  home.xy += aMisc.w * .045 * vec2(sin(uTime * .8 + home.x * .7 + h1 * 6.), cos(uTime * .65 + home.y * .8 + h2 * 6.));

  // Forming: letters lift off the lines of the page and fly to what they describe.
  float f = clamp(st.x * 1.7 - h1 * .5 - h2 * .2, 0., 1.);
  float fe = 1. - pow(1. - f, 3.);
  vec3 page = vec3(uPage.x + (h2 - .5) * uPage.z, uPage.y + (floor(h3 * 7.) / 6. - .5) * uPage.w, 1.5);
  vec3 pos = mix(page, home, fe) + drift(home * .8 + h4 * 5., uTime + h1 * 9.) * f * (1. - f) * 3.4;
  alpha *= smoothstep(0., .1, f);
  float turn = (1. - fe) * (h4 - .5) * 9.;
  size *= mix(.6, 1., fe);

  // Forgetting: the edge facing the wind goes first. A few letters stay, as the outline of what was here.
  float stays = step(h4, .12);
  float g = clamp(st.y * 1.9 - (.45 - aHome.x * .045) - h1 * .45, 0., 1.) * (1. - stays);
  vec3 far = vec3((h2 - .5) * 25. + 2., (h3 - .5) * 15., (h1 - .5) * 11. - 1.5) + drift(aHome.xyz, uTime * .35 + h1 * 20.) * .8;
  vec3 blown = pos + vec3(1., .42, .25) * g * g * (3. + 6. * h2) + drift(pos, uTime * 1.2 + h3 * 8.) * g * 1.3;
  pos = mix(blown, far, smoothstep(.45, 1., g));
  turn += g * (h4 - .5) * 11.;
  float loose = smoothstep(.35, 1., g);
  alpha *= mix(1., h3 < .07 ? .5 : 0., loose);
  alpha *= mix(1., .42, stays * smoothstep(.2, 1., st.y));
  size *= 1. + g * .25;

  // Breath of the voice, and the ring that runs through a part as it lands.
  pos += drift(home * 2.3, uTime * 5.) * uVoice * (.03 + .12 * loose);
  pos.xy += normalize(aHome.xy - uWash[part].xy + .001) * st.w * st.w * .16 * (h1 + .3);

  // Fading in the sky: colder, thinner, unravelling.
  float dim = 1. - uVital[part];
  pos.xy += vec2(1., .5) * dim * step(h1, .3) * h2 * h2 * 2.2 + drift(home, uTime * .3).xy * dim * .06;
  alpha *= mix(1., .5 + .14 * sin(uTime * 2.3 + float(part) * 2.) , dim) * (1. - dim * step(h1, .3) * .5);

  // Colour
  vec3 c = aLook.rgb;
  float light = dot(c, vec3(.3, .59, .11));
  vec3 ink = mix(vec3(.075, .09, .105), vec3(.56, .575, .55), smoothstep(.05, 1., light));
  float dry = 0.;
  if (uPaint < .999 || uClear > .001) {
    dry = min(uInk[part], 1. - painted(home.xy));
    float gap = blank(aHome.xy, 0.);
    alpha *= 1. - gap * .93;
    dry = max(dry, gap);
  }
  c = mix(c, ink, dry * (1. - st.z));
  alpha *= mix(1., .9, dry);
  // On bare paper the scenery is only a memory, and it leaves room for the reader's words.
  if (part == 8) alpha *= mix(1., .5 * smoothstep(-6.4, -1.2, aHome.x), dry);
  c = mix(c, mix(vec3(.42, .02, .04), vec3(.93, .16, .1), light), st.z);
  pos.y -= st.z * h1 * h1 * h1 * (.7 + .25 * sin(uTime + h2 * 6.));
  c = mix(c, vec3(1., .86, .5), st.w * (.45 + .4 * h2));
  c = mix(c, vec3(.55, .65, .9) * (light + .15), dim * .75);

  pos = pos * uPlace[part].w + uPlace[part].xyz;
  size *= uPlace[part].w;
  if (h11(id * .517) > uKeep) size = 0.;

  float a = rot + turn, s = sin(a), k = cos(a);
  vec2 q = position.xy * size * 1.32;
  vec4 mv = viewMatrix * vec4(pos + vec3(k * q.x - s * q.y, s * q.x + k * q.y, 0.), 1.);
  gl_Position = projectionMatrix * mv;
  alpha *= uFade * smoothstep(.6, 2.5, -mv.z);
  if (alpha < .01) gl_Position = vec4(2., 2., 2., 1.);

  float glyph = floor(aMisc.y + .5);
  vec2 cell = vec2(mod(glyph, ${ATLAS_SIDE}.), floor(glyph / ${ATLAS_SIDE}.));
  vUv = (cell + vec2(position.x + .5, .5 - position.y)) / ${ATLAS_SIDE}.;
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
  float a = smoothstep(.08, .82, texture(uAtlas, vUv, -.9).a) * vColor.a;
  if (a < .004) discard;
  color = vec4(vColor.rgb * a * (1. + vGlow * .5), a * (1. - vGlow * .75));
}
`;

export const skyVertex = /* glsl */ `
in vec3 position;
out vec2 vUv;
void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }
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
${NOISE}
${WASH}
void main(){
  vec2 p = (vUv - .5) * vec2(10.8 * uAspect, 10.8);
  vec2 q = p + uShift;
  float n = fbm(q * .42 + uTime * .012);
  float up = clamp(vUv.y + (n - .5) * .22, 0., 1.);
  vec3 sky = up > .62 ? mix(uSky[1], uSky[0], smoothstep(.62, 1., up)) : up > .44 ? mix(uSky[2], uSky[1], smoothstep(.44, .62, up)) : mix(uSky[3], uSky[2], smoothstep(.27, .44, up));
  sky *= .5 + .16 * fbm(q * vec2(.8, 5.));
  float deep = uHorizon - q.y;
  vec3 ground = mix(uGround[0], uGround[1], smoothstep(-.2, 2.4, deep + n * .8 - .4)) * (.42 + .22 * fbm(q * vec2(.7, 6.) + uTime * .03));
  sky = mix(sky, ground, smoothstep(-.06, .1, deep));
  sky *= mix(.62, 1., smoothstep(-9., 1., p.x));

  float wet = uVoid > .999 ? 1. : painted(p);
  vec3 world = sky;
  if (wet < .999) {
  float stain = fbm(q * .3 + 9.), fibre = noise(q * vec2(3., 90.)) * .5 + noise(q * vec2(80., 4.)) * .5;
  vec3 paper = mix(vec3(.93, .885, .79), vec3(.72, .685, .61), smoothstep(.35, .78, stain));
  paper = mix(paper, vec3(.63, .64, .62), smoothstep(.5, .85, fbm(q * .22 + 31.)) * .5) * (.965 + .05 * fibre);

  // Pigment gathers at the drying edge of a wash.
  float rim = wet * (1. - wet) * 4.;
  world = mix(paper, sky, wet) * (1. - rim * .3);
  }

  float r = length((p - vec2(0., .6)) * vec2(.8, 1.));
  vec3 space = mix(vec3(.135, .2, .43), vec3(.013, .022, .075), smoothstep(0., 9.5, r + (n - .5) * 3.));
  color = vec4(mix(world, space, uVoid), 1.);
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
uniform float uTime, uBloom, uAspect, uRead;
uniform vec2 uSize;
${NOISE}
void main(){
  vec3 c = texture(uMap, vUv).rgb;
  c += texture(uBlur, vUv).rgb * uBloom;
  vec2 d = (vUv - .5) * vec2(uAspect / 1.78, 1.);
  c *= 1. - smoothstep(.42, .98, length(d)) * .5;
  c *= 1. - uRead * smoothstep(.42, .0, vUv.x) * .5;
  // Grain of hand-made paper, fixed to the sheet, plus the slightest shimmer.
  vec2 g = vUv * uSize;
  float grain = noise(g * .72) * .6 + hash(floor(g) + floor(uTime * 8.)) * .4;
  c += (grain - .5) * .052;
  color = vec4(c, 1.);
}
`;
