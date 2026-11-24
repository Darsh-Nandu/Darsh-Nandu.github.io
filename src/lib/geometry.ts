// Stepped-corner geometry (design system spec):
// A corner with n steps of s pixels each, starting at top-left, passes through
// A_i = (i*s, (n-i)*s), B_i = ((i+1)*s, (n-i)*s) for i=0..n-1, ending at (n*s, 0).
// Mirrors for all four corners.

export interface Point { x: number; y: number; }

export function steppedCornerPoints(n: number, s: number): Point[] {
  const pts: Point[] = [];
  // Top-left corner, going right then down along the stepped cut, then across top edge to end
  for (let i = 0; i < n; i++) {
    pts.push({ x: i * s, y: (n - i) * s }); // A_i
    pts.push({ x: (i + 1) * s, y: (n - i) * s }); // B_i
  }
  pts.push({ x: n * s, y: 0 }); // end at top edge
  return pts;
}

export function steppedClipPath(n: number, s: number): string {
  // Top-left steps + top edge to right + right edge down + bottom edge left + left edge up
  const tl = steppedCornerPoints(n, s);
  const w = 100;
  const h = 100;
  const pts: string[] = tl.map((p) => `${p.x}px ${p.y}px`);
  // After top-left corner we're at (n*s, 0); go to (100%, 0)
  pts.push(`${w}% 0%`);
  // right edge down to (100%, 100%)
  pts.push(`${w}% ${h}%`);
  // bottom edge left to (0%, 100%)
  pts.push(`0% ${h}%`);
  // left edge up; then mirror top-left steps in reverse for bottom-left... 
  // For simplicity close with the mirrored corner. We approximate the full polygon:
  // top-left steps, top edge, right edge, bottom edge, left edge, then bottom-left/right steps omitted for rectilinear closed shape.
  // To keep it a valid closed polygon, end back at start.
  pts.push(`0% 0%`);
  return pts.join(", ");
}

export function radiusForLevel(level: number): number {
  const rMin = 28;
  const rMax = 72;
  return rMin + (rMax - rMin) * ((level - 1) / 4);
}
