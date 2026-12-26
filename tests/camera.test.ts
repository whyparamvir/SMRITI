import { describe, expect, it } from "vitest";
import { around, closeUp, isCut, nearness, type Pane } from "@/engine/camera";
import type { Box } from "@/engine/paint";

const PANES: Pane[] = [
  { page: -0.93, X: 9.6, Y: 5.4 },
  { page: -0.93, X: 9.6, Y: 7.2 },
  { page: -0.93, X: 11.6, Y: 5.4 },
];
/** Figures of all sizes, all over the painted side of the sheet. */
const FIGURES = [1, 2.4, 4, 5.4].flatMap((w) =>
  [1, 3, 5, 7].flatMap((h) => [-1.6, 1, 3.5, 6, 8.4].flatMap((x) => [-5.2, -2, 1, 4].map((y): Box => [x, y, x + w, y + h])).filter((b) => b[2] <= 9.4 && b[3] <= 5.3)),
);

describe("the camera", () => {
  it.each(PANES)("never cuts off the one it goes to, in a window like %o", (pane) => {
    for (const box of FIGURES) for (const nearest of [1.1, 1.4, 1.7]) expect(isCut(box, closeUp(box, nearest, pane), pane), box.join()).toBe(false);
  });

  it("never looks past the edge of the painting", () => {
    for (const box of FIGURES) {
      const aim = closeUp(box, 1.7, PANES[0]);
      const rim = 1 - 1 / nearness(aim);
      expect(Math.abs(aim.x)).toBeLessThanOrEqual(9.6 * rim + 1e-9);
      expect(Math.abs(aim.y)).toBeLessThanOrEqual(5.4 * rim + 1e-9);
    }
  });

  it("goes closer to what is small", () => {
    expect(nearness(closeUp([4, 0, 5, 1], 1.7, PANES[0]))).toBeGreaterThan(nearness(closeUp([1, -5, 8, 3], 1.7, PANES[0])));
  });

  it("takes in two who stand together, and not two who are far apart", () => {
    expect(around([1, -4, 3, 0], [4, -4, 6, 1])).toEqual([1, -4, 6, 1]);
    expect(around([-1.8, -4, 0, 0], [8, -4, 9.4, 1])).toBeNull();
  });

  it("knows who is cut in two, and lets a castle be", () => {
    const aim = { x: 0, y: 0, z: 0 };
    expect(isCut([8, -2, 11, 2], aim, PANES[0])).toBe(true);
    expect(isCut([4, -2, 6, 2], aim, PANES[0])).toBe(false);
    expect(isCut([10, -2, 12, 2], aim, PANES[0])).toBe(false);
    expect(isCut([5, -5, 12, 5], aim, PANES[0])).toBe(false);
  });
});
