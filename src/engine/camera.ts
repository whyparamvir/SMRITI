import { CAMERA, type Box } from "./paint";

/** Where the camera is: how far aside, how far up, and how near. */
export type Aim = { x: number; y: number; z: number };
/** From here it sees the whole picture. */
export const WHOLE: Aim = { x: 0, y: 0, z: 0 };
/** The window in units of the stage: where the page ends, and its right and upper edge. */
export type Pane = { page: number; X: number; Y: number };

/** The painted sheet ends here, to the sides and above. */
const [SIDE, TOP] = [9.6, 5.4];
/** The camera takes in others up to this width and height. */
const [WIDEST, TALLEST] = [9.4, 9];
/** Houses, castles and trees are larger than this, and may be cut by the edge of the picture. */
const LARGE = [5.5, 7.6];
/** So much of the window is used, so that nothing touches its edge. */
const RIM = 0.95;

/** How many times closer everything looks from there. */
export const nearness = ({ z }: Aim) => CAMERA / (CAMERA - z);

/** One box around two, if the camera can still see all of it from close by. */
export function around(a: Box, b: Box): Box | null {
  const both: Box = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
  return both[2] - both[0] > WIDEST || both[3] - both[1] > TALLEST ? null : both;
}

const keep = (v: number, least: number, most: number) => Math.min(Math.max(v, Math.min(least, most)), Math.max(least, most));

/** From where the camera sees all of a box, but no nearer than so many times. It lies in the painted part of the window, and the sheet never ends before the window does. */
export function closeUp([left, bottom, right, top]: Box, nearest: number, { page, X, Y }: Pane): Aim {
  const [x, y] = [(left + right) / 2, (bottom + top) / 2];
  const fits = Math.min((X * RIM - page) / (right - left), (2 * Y * RIM) / (top - bottom));
  // Whoever stands close to the page comes out from under it only when the camera is near.
  const free = (SIDE + page) / Math.max(1, SIDE + left);
  const zoom = Math.min(1.7, Math.max(1.06, free, Math.min(nearest, fits)));
  const rim = 1 - 1 / zoom;
  const toX = keep(x - (x * 0.4 + 2.52) / zoom, right - (X * RIM) / zoom, left - page / zoom);
  const toY = keep(y - (y * 0.4) / zoom, top - (Y * RIM) / zoom, bottom + (Y * RIM) / zoom);
  return { x: keep(toX, -SIDE * rim, SIDE * rim), y: keep(toY, -TOP * rim, TOP * rim), z: CAMERA * rim };
}

/** How much of a box is in the picture. */
function shareOf([left, bottom, right, top]: Box, aim: Aim, { page, X, Y }: Pane): number {
  const zoom = nearness(aim);
  const across = Math.min(X, (right - aim.x) * zoom) - Math.max(page, (left - aim.x) * zoom);
  const down = Math.min(Y, (top - aim.y) * zoom) - Math.max(-Y, (bottom - aim.y) * zoom);
  return across <= 0 || down <= 0 ? 0 : (across * down) / ((right - left) * (top - bottom) * zoom * zoom);
}
/** Partly in the picture, and partly not. What is large may be. */
export function isCut(box: Box, aim: Aim, pane: Pane): boolean {
  if (box[2] - box[0] > LARGE[0] || box[3] - box[1] > LARGE[1]) return false;
  const share = shareOf(box, aim, pane);
  return share > 0.06 && share < 0.9;
}
/** Not in the picture at all, or hardly. */
export const isAway = (box: Box, aim: Aim, pane: Pane) => shareOf(box, aim, pane) <= 0.06;
