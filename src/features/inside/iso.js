// Isometric drawing helpers for the Inside the factory art. Grid units on the ground (X, Y),
// Z in pixels up; S is half a tile's width in pixels.
export const f = (n) => +n.toFixed(1);
export const pt = ([x, y]) => `${f(x)} ${f(y)}`;
export const poly = (...ps) => `M${ps.map(pt).join(" L")} Z`;

export function iso(S, CX, CY) {
  const P = (X, Y, Z = 0) => [CX + (X - Y) * S, CY + ((X + Y) * S) / 2 - Z];
  const box = (X, Y, w, d, h, z = 0) => ({
    left: poly(P(X, Y + d, z), P(X + w, Y + d, z), P(X + w, Y + d, z + h), P(X, Y + d, z + h)),
    right: poly(P(X + w, Y + d, z), P(X + w, Y, z), P(X + w, Y, z + h), P(X + w, Y + d, z + h)),
    top: poly(P(X, Y, z + h), P(X + w, Y, z + h), P(X + w, Y + d, z + h), P(X, Y + d, z + h)),
  });
  // Transforms for drawing flat in a face's plane: one local unit is one pixel along the face.
  const onTop = (X, Y, Z) => { const [x, y] = P(X, Y, Z); return `matrix(1 0.5 -1 0.5 ${f(x)} ${f(y)})`; };
  const onLeft = (X, Y, Z) => { const [x, y] = P(X, Y, Z); return `matrix(1 0.5 0 1 ${f(x)} ${f(y)})`; };
  const onRight = (X, Y, Z) => { const [x, y] = P(X, Y, Z); return `matrix(1 -0.5 0 1 ${f(x)} ${f(y)})`; };
  return { P, box, onTop, onLeft, onRight };
}

export const faces = (b, c) => `<path d="${b.left}" fill="${c[1]}"/><path d="${b.right}" fill="${c[2]}"/><path d="${b.top}" fill="${c[0]}"/>`;

// [top, left, right] per prism colour.
export const PRISM = [
  ["#fb7185", "#be123c", "#E11D48"],
  ["#a78bfa", "#6d28d9", "#7C3AED"],
  ["#38bdf8", "#0369a1", "#0284C7"],
  ["#fde047", "#ca8a04", "#FACC15"],
  ["#4ade80", "#15803d", "#16A34A"],
];
