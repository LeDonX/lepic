const EDGE = [
  1, 0.92, 1.07, 1.02, 0.93, 1.12, 0.98, 0.9, 1.03, 1.13, 0.94, 1.04, 0.93, 1.07, 1, 0.92, 1.09,
  0.97, 1.05, 0.91, 1.09, 0.99, 0.93, 1.04
];

export function inkFrames(panel: HTMLElement, source: HTMLElement | undefined): Keyframe[] | null {
  const bounds = panel.getBoundingClientRect();
  const target = source?.getBoundingClientRect();
  if (
    bounds.width === 0 ||
    bounds.height === 0 ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset['motion'] === 'reduced'
  )
    return null;

  const x =
    target && target.width > 0
      ? Math.max(0, Math.min(bounds.width, target.left + target.width / 2 - bounds.left))
      : bounds.width / 2;
  const y =
    target && target.height > 0
      ? Math.max(0, Math.min(bounds.height, target.top + target.height / 2 - bounds.top))
      : bounds.height / 2;
  const radius = Math.hypot(Math.max(x, bounds.width - x), Math.max(y, bounds.height - y)) * 1.24;
  const outline = (size: number, phase: number): string => {
    const points = EDGE.map((_, index) => {
      const angle = (index / EDGE.length) * Math.PI * 2;
      const distance = size * (EDGE[(index + phase) % EDGE.length] ?? 1);
      return { x: x + Math.cos(angle) * distance, y: y + Math.sin(angle) * distance };
    });
    const pair = (point: { x: number; y: number }): string =>
      `${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
    // Closed Catmull–Rom spline converted to cubic Béziers for an organic, interpolable edge.
    const curves = points.map((point, index) => {
      const before = points.at(index - 1) ?? point;
      const after = points[(index + 1) % points.length] ?? point;
      const next = points[(index + 2) % points.length] ?? after;
      const first = {
        x: point.x + (after.x - before.x) / 6,
        y: point.y + (after.y - before.y) / 6
      };
      const second = { x: after.x - (next.x - point.x) / 6, y: after.y - (next.y - point.y) / 6 };
      return `C${pair(first)} ${pair(second)} ${pair(after)}`;
    });
    return `path("M${pair(points[0] ?? { x, y })} ${curves.join(' ')} Z")`;
  };
  return [
    { clipPath: outline(8, 0), opacity: 0.55 },
    { clipPath: outline(radius * 0.36, 2), opacity: 1, offset: 0.38 },
    { clipPath: outline(radius, 4), opacity: 1 }
  ];
}
