const POINT_COUNT = 36;

export const INK_OPEN_DURATION_MS = 460;
export const INK_OPEN_EASING = 'cubic-bezier(0.30, 0.08, 0.22, 1)';
export const INK_CLOSE_DURATION_MS = 320;
export const INK_CLOSE_EASING = 'cubic-bezier(0.42, 0, 0.58, 1)';

export interface InkTransitionFrames {
  dialogOpen: Keyframe[];
  dialogClose: Keyframe[];
  washOpen: Keyframe[];
  washClose: Keyframe[];
}

interface Point {
  x: number;
  y: number;
}

/**
 * Deterministic harmonic profile producing asymmetric broad lobes + organic ink fingers
 * so the edge spreads like wet ink instead of a uniform rippled circle.
 */
function sampleProfile(seed: number, progress: number, layerOffset: number): number[] {
  const dramatic = 1 - 0.35 * progress * progress;
  const phase1 = seed * Math.PI * 2 + layerOffset * 0.7;
  const phase2 = seed * 11.7 + 1.3 + layerOffset * 1.1;
  const phase3 = seed * 17.3 + 2.6 - layerOffset * 0.5;
  const phase4 = seed * 23.1 + 0.4 + layerOffset * 1.6;
  const phase5 = seed * 31.7 + 4.1 - layerOffset * 0.9;
  const drift = progress * 0.55;

  const profile: number[] = [];
  for (let i = 0; i < POINT_COUNT; i += 1) {
    const angle = (i / POINT_COUNT) * Math.PI * 2;
    const raw =
      1 +
      dramatic *
        (0.16 * Math.sin(angle * 2 + phase1 + drift * 0.4) +
          0.21 * Math.cos(angle * 3 + phase2 - drift * 0.6) +
          0.15 * Math.sin(angle * 5 + phase3 + drift * 0.9) +
          0.09 * Math.cos(angle * 7 + phase4 - drift * 0.7) +
          0.05 * Math.sin(angle * 9 + phase5 + drift * 1.1));
    profile.push(Math.max(0.45, raw));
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
 * Compute synchronized organic ink-spread keyframes for the clipped dialog and its slightly
 * wider translucent ink-wash fringe. Seeded deterministically from the entry card position.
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
  // Clamp droplet origin so large hero buttons still bloom organically instead of starting as a wide slab.
  const startSize = hasTarget
    ? Math.max(18, Math.min(34, Math.min(target.width, target.height) * 0.14))
    : 22;

  const finalDialogProfile = sampleProfile(seed, 1, 0);
  const finalDialogMin = Math.min(...finalDialogProfile);
  // Expand just far enough for the deepest bay to clear the farthest corner cleanly.
  const endDialogSize = (cornerDist / finalDialogMin) * 1.04;

  const finalWashProfile = sampleProfile(seed, 1, 0.16);
  const finalWashMin = Math.min(...finalWashProfile);
  const endWashSize = (cornerDist / finalWashMin) * 1.055;

  const sizeAt = (fraction: number, end: number): number =>
    startSize + (end - startSize) * fraction;

  // Offsets match size fractions so there is no velocity kink between keyframe segments.
  const d0 = buildBlobPath(x, y, sizeAt(0, endDialogSize), sampleProfile(seed, 0, 0));
  const d1 = buildBlobPath(x, y, sizeAt(0.3, endDialogSize), sampleProfile(seed, 0.3, 0));
  const d2 = buildBlobPath(x, y, sizeAt(0.62, endDialogSize), sampleProfile(seed, 0.62, 0));
  const d3 = buildBlobPath(x, y, endDialogSize, finalDialogProfile);

  // Keep the translucent wet-ink fringe tight to the dialog contour to avoid a thick outer band.
  const w0 = buildBlobPath(x, y, sizeAt(0, endWashSize) * 1.08, sampleProfile(seed, 0, 0.16));
  const w1 = buildBlobPath(x, y, sizeAt(0.3, endWashSize) * 1.035, sampleProfile(seed, 0.3, 0.16));
  const w2 = buildBlobPath(x, y, sizeAt(0.62, endWashSize) * 1.02, sampleProfile(seed, 0.62, 0.16));
  const w3 = buildBlobPath(x, y, endWashSize * 1.01, finalWashProfile);

  return {
    dialogOpen: [
      { clipPath: d0, opacity: 0.9 },
      { clipPath: d1, opacity: 1, offset: 0.3 },
      { clipPath: d2, opacity: 1, offset: 0.62 },
      { clipPath: d3, opacity: 1 }
    ],
    dialogClose: [
      { clipPath: d3, opacity: 1 },
      { clipPath: d2, opacity: 1, offset: 0.38 },
      { clipPath: d1, opacity: 0.94, offset: 0.7 },
      { clipPath: d0, opacity: 0 }
    ],
    washOpen: [
      { clipPath: w0, opacity: 0.42 },
      { clipPath: w1, opacity: 0.28, offset: 0.3 },
      { clipPath: w2, opacity: 0.12, offset: 0.62 },
      { clipPath: w3, opacity: 0 }
    ],
    washClose: [
      { clipPath: w3, opacity: 0 },
      { clipPath: w2, opacity: 0.12, offset: 0.38 },
      { clipPath: w1, opacity: 0.24, offset: 0.7 },
      { clipPath: w0, opacity: 0 }
    ]
  };
}

export function inkFrames(panel: HTMLElement, source: HTMLElement | undefined): Keyframe[] | null {
  return createInkTransition(panel, source)?.dialogOpen ?? null;
}
