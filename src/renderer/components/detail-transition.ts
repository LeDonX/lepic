const POINT_COUNT = 28;

export const INK_OPEN_DURATION_MS = 420;
export const INK_OPEN_EASING = 'cubic-bezier(0.22, 0.68, 0.28, 1)';
export const INK_CLOSE_DURATION_MS = 300;
export const INK_CLOSE_EASING = 'cubic-bezier(0.42, 0, 0.58, 1)';

export interface InkTransitionFrames {
  dialogOpen: Keyframe[];
  dialogClose: Keyframe[];
}

interface Point {
  x: number;
  y: number;
}

/**
 * Deterministic harmonic profile producing asymmetric organic lobes
 * so the edge spreads smoothly like ink without an outer border fringe.
 */
function sampleProfile(seed: number, progress: number): number[] {
  const dramatic = 1 - 0.35 * progress * progress;
  const phase1 = seed * Math.PI * 2;
  const phase2 = seed * 11.7 + 1.3;
  const phase3 = seed * 17.3 + 2.6;
  const phase4 = seed * 23.1 + 0.4;
  const drift = progress * 0.45;

  const profile: number[] = [];
  for (let i = 0; i < POINT_COUNT; i += 1) {
    const angle = (i / POINT_COUNT) * Math.PI * 2;
    const raw =
      1 +
      dramatic *
        (0.14 * Math.sin(angle * 2 + phase1 + drift * 0.4) +
          0.18 * Math.cos(angle * 3 + phase2 - drift * 0.6) +
          0.11 * Math.sin(angle * 5 + phase3 + drift * 0.8) +
          0.06 * Math.cos(angle * 7 + phase4 - drift * 0.6));
    profile.push(Math.max(0.55, raw));
  }
  return profile;
}

function buildBlobPath(cx: number, cy: number, size: number, profile: readonly number[]): string {
  const points: Point[] = profile.map((scale, index) => {
    const angle = (index / profile.length) * Math.PI * 2;
    const distance = size * scale;
    return { x: cx + Math.cos(angle) * distance, y: cy + Math.sin(angle) * distance };
  });

  const pair = (point: Point): string => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
  // Closed Catmull–Rom spline converted to cubic Béziers for smooth, interpolable organic edges.
  const curves = points.map((point, index) => {
    const before = points.at(index - 1) ?? point;
    const after = points[(index + 1) % points.length] ?? point;
    const next = points[(index + 2) % points.length] ?? after;
    const c1 = { x: point.x + (after.x - before.x) / 6, y: point.y + (after.y - before.y) / 6 };
    const c2 = { x: after.x - (next.x - point.x) / 6, y: after.y - (next.y - point.y) / 6 };
    return `C${pair(c1)} ${pair(c2)} ${pair(after)}`;
  });
  return `path("M${pair(points[0] ?? { x: cx, y: cy })} ${curves.join(' ')} Z")`;
}

function isReducedMotion(): boolean {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset['motion'] === 'reduced'
  );
}

/**
 * Compute single-layer organic ink-spread keyframes for the detail dialog.
 * Seeded deterministically from the entry card position; the final frame clears every corner
 * comfortably so removing clip-path at animation end is pixel-identical with zero flicker.
 */
export function createInkTransition(
  panel: HTMLElement,
  source: HTMLElement | undefined
): InkTransitionFrames | null {
  const bounds = panel.getBoundingClientRect();
  if (bounds.width === 0 || bounds.height === 0 || isReducedMotion()) {
    return null;
  }

  const target = source?.getBoundingClientRect();
  const hasTarget = target !== undefined && target.width > 0 && target.height > 0;
  const x = hasTarget
    ? Math.max(0, Math.min(bounds.width, target.left + target.width / 2 - bounds.left))
    : bounds.width / 2;
  const y = hasTarget
    ? Math.max(0, Math.min(bounds.height, target.top + target.height / 2 - bounds.top))
    : bounds.height / 2;

  const seed = (Math.sin(x * 0.031 + y * 0.047) + 1) * 0.5;
  const cornerDist = Math.hypot(Math.max(x, bounds.width - x), Math.max(y, bounds.height - y));
  const startSize = hasTarget
    ? Math.max(16, Math.min(30, Math.min(target.width, target.height) * 0.14))
    : 20;

  const finalProfile = sampleProfile(seed, 1);
  const finalMin = Math.min(...finalProfile);
  // Generous overshoot ensures the deepest bay clears the farthest corner well before the end.
  const endSize = (cornerDist / finalMin) * 1.15;

  const sizeAt = (fraction: number): number => startSize + (endSize - startSize) * fraction;

  const d0 = buildBlobPath(x, y, sizeAt(0), sampleProfile(seed, 0));
  const d1 = buildBlobPath(x, y, sizeAt(0.36), sampleProfile(seed, 0.36));
  const d2 = buildBlobPath(x, y, endSize, finalProfile);

  return {
    dialogOpen: [
      { clipPath: d0, opacity: 1 },
      { clipPath: d1, opacity: 1, offset: 0.36 },
      { clipPath: d2, opacity: 1 }
    ],
    dialogClose: [
      { clipPath: d2, opacity: 1 },
      { clipPath: d1, opacity: 1, offset: 0.6 },
      { clipPath: d0, opacity: 0 }
    ]
  };
}

export function inkFrames(panel: HTMLElement, source: HTMLElement | undefined): Keyframe[] | null {
  return createInkTransition(panel, source)?.dialogOpen ?? null;
}
