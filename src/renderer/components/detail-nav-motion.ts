import type { NavButtonTarget, NavTargetsResult } from '@shared/viewer';

export interface NavButtonElements {
  button: HTMLButtonElement | null;
  surface: HTMLSpanElement | null;
  icon: HTMLSpanElement | null;
}

interface TrailPoint {
  x: number;
  y: number;
  age: number;
  speed: number;
}

interface TrailMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  kind: 'orb' | 'spark';
  rotation: number;
  spin: number;
  hueMix: number;
  phase: number;
}

interface TrailRipple {
  x: number;
  y: number;
  age: number;
  life: number;
  startR: number;
  endR: number;
}

interface DirtyRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function expandDirtyRect(rect: DirtyRect | null, left: number, top: number, right: number, bottom: number): DirtyRect {
  if (rect === null) {
    return { left, top, right, bottom };
  }
  if (left < rect.left) rect.left = left;
  if (top < rect.top) rect.top = top;
  if (right > rect.right) rect.right = right;
  if (bottom > rect.bottom) rect.bottom = bottom;
  return rect;
}

function computeEffectsBounds(
  states: readonly ButtonSpringState[],
  maxWidth: number,
  maxHeight: number
): DirtyRect | null {
  let bounds: DirtyRect | null = null;
  for (const state of states) {
    for (const ripple of state.ripples) {
      const progress = clamp(ripple.age / ripple.life, 0, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const radius = ripple.startR + (ripple.endR - ripple.startR) * eased + 4;
      bounds = expandDirtyRect(
        bounds,
        ripple.x - radius,
        ripple.y - radius,
        ripple.x + radius,
        ripple.y + radius
      );
    }
    if (state.trail.length >= 2) {
      const pad = 26;
      for (const point of state.trail) {
        bounds = expandDirtyRect(bounds, point.x - pad, point.y - pad, point.x + pad, point.y + pad);
      }
    }
    for (const mote of state.motes) {
      const pad = mote.size * 2.5 + 3;
      bounds = expandDirtyRect(bounds, mote.x - pad, mote.y - pad, mote.x + pad, mote.y + pad);
    }
  }
  if (bounds === null) return null;
  const left = Math.max(0, Math.floor(bounds.left));
  const top = Math.max(0, Math.floor(bounds.top));
  const right = Math.min(maxWidth, Math.ceil(bounds.right));
  const bottom = Math.min(maxHeight, Math.ceil(bounds.bottom));
  if (right <= left || bottom <= top) return null;
  return { left, top, right, bottom };
}

interface TrailPalette {
  haloTail: string;
  haloMid: string;
  haloHead: string;
  coreMid: string;
  coreHead: string;
  wispMid: string;
  wispHead: string;
  moteColors: readonly [string, string, string];
  ripple: string;
}

interface ButtonSpringState {
  initialized: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  vScale: number;
  targetX: number;
  targetY: number;
  targetScale: number;
  following: boolean;
  lastRenderedFollowing: boolean | null;
  /** 1 = 左侧按钮，-1 = 右侧按钮；用于弧线偏向外侧空白区 */
  sideSign: 1 | -1;
  trail: TrailPoint[];
  motes: TrailMote[];
  ripples: TrailRipple[];
  moteCarry: number;
  wispPhase: number;
}

interface SpringAxis {
  stiffness: number;
  damping: number;
}

const ENGAGE_SPRING_X: SpringAxis = { stiffness: 360, damping: 27 };
const ENGAGE_SPRING_Y: SpringAxis = { stiffness: 235, damping: 22.5 };
const RETURN_SPRING_X: SpringAxis = { stiffness: 175, damping: 19.5 };
const RETURN_SPRING_Y: SpringAxis = { stiffness: 215, damping: 21.5 };
const SCALE_ENGAGE_SPRING: SpringAxis = { stiffness: 320, damping: 24 };
const SCALE_RETURN_SPRING: SpringAxis = { stiffness: 240, damping: 22 };

const FOLLOW_SCALE = 1.07;
const MAX_FRAME_DT = 0.032;
const FIXED_SUBSTEP = 0.008;
const SETTLE_POS_EPS = 0.14;
const SETTLE_VEL_EPS = 0.9;
const SETTLE_SCALE_EPS = 0.002;

const TRAIL_LIFETIME = 0.36;
const TRAIL_MAX_POINTS = 28;
const TRAIL_MIN_DIST = 2.6;
const MOTE_MAX_COUNT = 20;
const MOTE_SPAWN_SPEED = 78;

const LIGHT_PALETTE: TrailPalette = {
  haloTail: 'rgba(148, 178, 255, 0)',
  haloMid: 'rgba(136, 188, 255, 0.24)',
  haloHead: 'rgba(162, 212, 255, 0.44)',
  coreMid: 'rgba(196, 182, 255, 0.46)',
  coreHead: 'rgba(255, 255, 255, 0.92)',
  wispMid: 'rgba(244, 186, 232, 0.3)',
  wispHead: 'rgba(255, 255, 255, 0.72)',
  moteColors: ['255, 255, 255', '128, 194, 255', '188, 160, 255'],
  ripple: '142, 198, 255'
};

const SKY_PALETTE: TrailPalette = {
  haloTail: 'rgba(138, 190, 255, 0)',
  haloMid: 'rgba(130, 196, 255, 0.28)',
  haloHead: 'rgba(210, 236, 255, 0.5)',
  coreMid: 'rgba(202, 206, 255, 0.5)',
  coreHead: 'rgba(255, 255, 255, 0.96)',
  wispMid: 'rgba(240, 198, 234, 0.34)',
  wispHead: 'rgba(255, 255, 255, 0.8)',
  moteColors: ['255, 255, 255', '154, 214, 255', '214, 186, 255'],
  ripple: '176, 220, 255'
};

const DARK_PALETTE: TrailPalette = {
  haloTail: 'rgba(92, 148, 255, 0)',
  haloMid: 'rgba(92, 168, 255, 0.26)',
  haloHead: 'rgba(146, 216, 255, 0.48)',
  coreMid: 'rgba(164, 152, 255, 0.52)',
  coreHead: 'rgba(232, 246, 255, 0.94)',
  wispMid: 'rgba(220, 156, 255, 0.32)',
  wispHead: 'rgba(224, 244, 255, 0.76)',
  moteColors: ['234, 246, 255', '114, 196, 255', '186, 156, 255'],
  ripple: '132, 200, 255'
};

function readTrailPalette(): TrailPalette {
  if (typeof document === 'undefined') return LIGHT_PALETTE;
  const root = document.documentElement.dataset;
  if (root['theme'] === 'dark') {
    return DARK_PALETTE;
  }
  if (root['visualStyle'] === 'sky-glass') {
    return SKY_PALETTE;
  }
  return LIGHT_PALETTE;
}

function isReducedMotion(): boolean {
  if (typeof window === 'undefined') return true;
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset['motion'] === 'reduced'
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function createButtonState(sideSign: 1 | -1): ButtonSpringState {
  return {
    initialized: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    scale: 1,
    vScale: 0,
    targetX: 0,
    targetY: 0,
    targetScale: 1,
    following: false,
    lastRenderedFollowing: null,
    sideSign,
    trail: [],
    motes: [],
    ripples: [],
    moteCarry: 0,
    wispPhase: sideSign === 1 ? 0 : Math.PI * 0.7
  };
}

function clearEffects(state: ButtonSpringState): void {
  state.trail.length = 0;
  state.motes.length = 0;
  state.ripples.length = 0;
  state.moteCarry = 0;
}

function hasActiveEffects(state: ButtonSpringState): boolean {
  return state.trail.length > 0 || state.motes.length > 0 || state.ripples.length > 0;
}

function pushTrailPoint(state: ButtonSpringState, speed: number): void {
  const last = state.trail.at(-1);
  if (last !== undefined && Math.hypot(state.x - last.x, state.y - last.y) < TRAIL_MIN_DIST) {
    return;
  }
  state.trail.push({ x: state.x, y: state.y, age: 0, speed });
  if (state.trail.length > TRAIL_MAX_POINTS) {
    state.trail.shift();
  }
}

function spawnRipple(state: ButtonSpringState, nextFollowing: boolean): void {
  state.ripples.push({
    x: state.x,
    y: state.y,
    age: 0,
    life: nextFollowing ? 0.38 : 0.32,
    startR: 15,
    endR: nextFollowing ? 42 : 34
  });
  if (state.ripples.length > 3) {
    state.ripples.shift();
  }
}

function spawnMote(state: ButtonSpringState, speed: number): void {
  if (state.motes.length >= MOTE_MAX_COUNT || speed < 1) return;
  const dirX = state.vx / speed;
  const dirY = state.vy / speed;
  const nx = -dirY;
  const ny = dirX;

  const spread = (Math.random() - 0.5) * 20;
  const backOffset = 6 + Math.random() * 10;
  const lateralSpeed = (Math.random() - 0.5) * 62;
  const dragSpeed = 20 + Math.random() * 34;
  const isSpark = Math.random() < (speed > 260 ? 0.38 : 0.24);

  state.motes.push({
    x: state.x - dirX * backOffset + nx * spread,
    y: state.y - dirY * backOffset + ny * spread,
    vx: -dirX * dragSpeed + nx * lateralSpeed,
    vy: -dirY * dragSpeed + ny * lateralSpeed - (8 + Math.random() * 14),
    age: 0,
    life: isSpark ? 0.36 + Math.random() * 0.22 : 0.3 + Math.random() * 0.24,
    size: isSpark ? 2.6 + Math.random() * 2.4 : 1.4 + Math.random() * 2.1,
    kind: isSpark ? 'spark' : 'orb',
    rotation: Math.random() * Math.PI * 0.5,
    spin: (Math.random() - 0.5) * 5.2,
    hueMix: Math.floor(Math.random() * 3),
    phase: Math.random() * Math.PI * 2
  });
}

function advanceEffects(state: ButtonSpringState, dt: number, enabled: boolean): void {
  const speed = Math.hypot(state.vx, state.vy);
  state.wispPhase += dt * (4.2 + Math.min(8, speed / 95));

  for (let i = state.trail.length - 1; i >= 0; i -= 1) {
    const point = state.trail[i];
    if (point === undefined) continue;
    point.age += dt;
    if (point.age >= TRAIL_LIFETIME) {
      state.trail.splice(i, 1);
    }
  }

  for (let i = state.motes.length - 1; i >= 0; i -= 1) {
    const mote = state.motes[i];
    if (mote === undefined) continue;
    mote.age += dt;
    if (mote.age >= mote.life) {
      state.motes.splice(i, 1);
      continue;
    }
    const drag = Math.max(0, 1 - dt * 3.1);
    mote.vx *= drag;
    mote.vy *= drag;
    const swirl = Math.sin(mote.age * 11 + mote.phase) * 18;
    mote.x += (mote.vx + swirl * 0.4) * dt;
    mote.y += (mote.vy - 6) * dt;
    mote.rotation += mote.spin * dt;
  }

  for (let i = state.ripples.length - 1; i >= 0; i -= 1) {
    const ripple = state.ripples[i];
    if (ripple === undefined) continue;
    ripple.age += dt;
    if (ripple.age >= ripple.life) {
      state.ripples.splice(i, 1);
    }
  }

  if (enabled && speed > MOTE_SPAWN_SPEED) {
    const rate = Math.min(34, (speed - MOTE_SPAWN_SPEED) * 0.052 + 4);
    state.moteCarry += dt * rate;
    while (state.moteCarry >= 1) {
      state.moteCarry -= 1;
      spawnMote(state, speed);
    }
  } else {
    state.moteCarry = Math.max(0, state.moteCarry - dt * 4);
  }
}

function buildRibbonPoints(
  trail: readonly TrailPoint[],
  wispOffset: number,
  wispPhase: number,
  maxHalfWidth: number
): { left: Array<{ x: number; y: number }>; right: Array<{ x: number; y: number }> } {
  const left: Array<{ x: number; y: number }> = [];
  const right: Array<{ x: number; y: number }> = [];
  const count = trail.length;
  const denom = Math.max(1, count - 1);

  for (let i = 0; i < count; i += 1) {
    const point = trail[i];
    if (point === undefined) continue;
    const prev = trail[Math.max(0, i - 1)] ?? point;
    const next = trail[Math.min(count - 1, i + 1)] ?? point;
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    const along = i / denom;
    const life = clamp(1 - point.age / TRAIL_LIFETIME, 0, 1);
    const weight = along * life;
    const speedFactor = clamp(point.speed / 820, 0.32, 1.05);
    const halfWidth = maxHalfWidth * Math.pow(weight, 0.85) * speedFactor;

    const flutter =
      wispOffset === 0
        ? 0
        : Math.sin(wispPhase - along * 5.2) * wispOffset * (1 - Math.pow(along, 2.6)) * life;
    const cx = point.x + nx * flutter;
    const cy = point.y + ny * flutter;

    left.push({ x: cx + nx * halfWidth, y: cy + ny * halfWidth });
    right.push({ x: cx - nx * halfWidth, y: cy - ny * halfWidth });
  }

  return { left, right };
}

function traceRibbonPolygon(
  ctx: CanvasRenderingContext2D,
  left: readonly { x: number; y: number }[],
  right: readonly { x: number; y: number }[]
): void {
  const first = left[0];
  if (first === undefined || left.length < 2 || right.length < 2) return;

  ctx.beginPath();
  ctx.moveTo(first.x, first.y);
  for (let i = 1; i < left.length - 1; i += 1) {
    const curr = left[i];
    const next = left[i + 1];
    if (curr === undefined || next === undefined) continue;
    ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) / 2, (curr.y + next.y) / 2);
  }
  const lastLeft = left.at(-1);
  if (lastLeft !== undefined) ctx.lineTo(lastLeft.x, lastLeft.y);

  const lastRight = right.at(-1);
  if (lastRight !== undefined) ctx.lineTo(lastRight.x, lastRight.y);
  for (let i = right.length - 2; i > 0; i -= 1) {
    const curr = right[i];
    const prev = right[i - 1];
    if (curr === undefined || prev === undefined) continue;
    ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + prev.x) / 2, (curr.y + prev.y) / 2);
  }
  const firstRight = right[0];
  if (firstRight !== undefined) ctx.lineTo(firstRight.x, firstRight.y);
  ctx.closePath();
}

function drawFourPointSpark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotation: number
): void {
  const inner = radius * 0.24;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(inner, -inner, radius, 0);
  ctx.quadraticCurveTo(inner, inner, 0, radius);
  ctx.quadraticCurveTo(-inner, inner, -radius, 0);
  ctx.quadraticCurveTo(-inner, -inner, 0, -radius);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderButtonTrail(
  ctx: CanvasRenderingContext2D,
  state: ButtonSpringState,
  palette: TrailPalette
): void {
  // 1. 起飞/归位时的柔和扩散涟漪
  for (const ripple of state.ripples) {
    const progress = clamp(ripple.age / ripple.life, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const radius = ripple.startR + (ripple.endR - ripple.startR) * eased;
    const alpha = (1 - progress) * (1 - progress) * 0.42;
    if (alpha <= 0.005) continue;

    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${palette.ripple}, ${alpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(0.8, 2.2 * (1 - progress));
    ctx.stroke();
  }

  // 2. 分层渐变流光缎带：外层雾晕 + 内层虹彩丝芯 + 轻盈副丝
  const trail = state.trail;
  if (trail.length >= 2) {
    const tail = trail[0];
    const head = trail.at(-1);
    if (tail !== undefined && head !== undefined && Math.hypot(head.x - tail.x, head.y - tail.y) > 2) {
      const haloGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
      haloGrad.addColorStop(0, palette.haloTail);
      haloGrad.addColorStop(0.55, palette.haloMid);
      haloGrad.addColorStop(1, palette.haloHead);

      const halo = buildRibbonPoints(trail, 0, state.wispPhase, 14.5);
      traceRibbonPolygon(ctx, halo.left, halo.right);
      ctx.fillStyle = haloGrad;
      ctx.fill();

      const wispGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
      wispGrad.addColorStop(0, palette.haloTail);
      wispGrad.addColorStop(0.5, palette.wispMid);
      wispGrad.addColorStop(1, palette.wispHead);

      const wisp = buildRibbonPoints(trail, 7.2, state.wispPhase, 3.8);
      traceRibbonPolygon(ctx, wisp.left, wisp.right);
      ctx.fillStyle = wispGrad;
      ctx.fill();

      const coreGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
      coreGrad.addColorStop(0, palette.haloTail);
      coreGrad.addColorStop(0.46, palette.coreMid);
      coreGrad.addColorStop(1, palette.coreHead);

      const core = buildRibbonPoints(trail, 1.4, state.wispPhase + 1.1, 6.2);
      traceRibbonPolygon(ctx, core.left, core.right);
      ctx.fillStyle = coreGrad;
      ctx.fill();
    }
  }

  // 3. 灵动微光星屑与光泡
  for (const mote of state.motes) {
    const progress = clamp(mote.age / mote.life, 0, 1);
    const fadeIn = clamp(progress * 5.2, 0, 1);
    const fadeOut = 1 - Math.pow(progress, 1.45);
    const pulse = 0.86 + 0.14 * Math.sin(mote.age * 18 + mote.phase);
    const alpha = fadeIn * fadeOut * pulse;
    if (alpha <= 0.01) continue;

    const rgb = palette.moteColors[mote.hueMix] ?? palette.moteColors[0];
    const r = mote.size * (0.45 + 0.55 * fadeOut);

    if (mote.kind === 'spark') {
      ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.28).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.9).toFixed(3)})`;
      drawFourPointSpark(ctx, mote.x, mote.y, r * 1.35, mote.rotation);
    } else {
      ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.24).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.78).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * 在「居中 ↔ 追随光标」切换时施加柔和的垂向弧线初速，
 * 使位移呈现自然弧线而非生硬直线，并按当前速度衰减以防快速往返边界时叠加速度。
 */
function applyArcImpulse(state: ButtonSpringState, nextFollowing: boolean): void {
  const dx = state.targetX - state.x;
  const dy = state.targetY - state.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 24) return;

  const speed = Math.hypot(state.vx, state.vy);
  const velocityDampen = Math.max(0, 1 - speed / 900);
  if (velocityDampen <= 0.05) return;

  const nx = -dy / distance;
  const ny = dx / distance;
  const horizontalBias = Math.abs(dx) >= Math.abs(dy);

  let sign: number;
  if (horizontalBias) {
    // 横向为主时：迎向光标微抬起、归位时微下沉，形成往返错位弧线
    const wantUp = nextFollowing ? -1 : 1;
    sign = ny * wantUp >= 0 ? 1 : -1;
  } else {
    // 纵向为主时：轻度向外侧留白微弯，避开视觉中轴的直上直下
    const outward = state.sideSign * -1;
    sign = nx * outward >= 0 ? 1 : -1;
    if (!nextFollowing) sign *= -1;
  }

  const baseMagnitude = nextFollowing
    ? Math.min(260, distance * 1.1)
    : Math.min(175, distance * 0.72);
  const impulse = baseMagnitude * velocityDampen * sign;

  state.vx += nx * impulse;
  state.vy += ny * impulse;
}

function stepButtonSpring(state: ButtonSpringState, dt: number): boolean {
  const axisX = state.following ? ENGAGE_SPRING_X : RETURN_SPRING_X;
  const axisY = state.following ? ENGAGE_SPRING_Y : RETURN_SPRING_Y;
  const scaleAxis = state.following ? SCALE_ENGAGE_SPRING : SCALE_RETURN_SPRING;

  state.vx += ((state.targetX - state.x) * axisX.stiffness - state.vx * axisX.damping) * dt;
  state.vy += ((state.targetY - state.y) * axisY.stiffness - state.vy * axisY.damping) * dt;
  state.x += state.vx * dt;
  state.y += state.vy * dt;

  state.vScale +=
    ((state.targetScale - state.scale) * scaleAxis.stiffness - state.vScale * scaleAxis.damping) *
    dt;
  state.scale += state.vScale * dt;

  const settled =
    Math.abs(state.targetX - state.x) < SETTLE_POS_EPS &&
    Math.abs(state.targetY - state.y) < SETTLE_POS_EPS &&
    Math.abs(state.vx) < SETTLE_VEL_EPS &&
    Math.abs(state.vy) < SETTLE_VEL_EPS &&
    Math.abs(state.targetScale - state.scale) < SETTLE_SCALE_EPS &&
    Math.abs(state.vScale) < 0.01;

  if (settled) {
    state.x = state.targetX;
    state.y = state.targetY;
    state.vx = 0;
    state.vy = 0;
    state.scale = state.targetScale;
    state.vScale = 0;
    return true;
  }

  return false;
}

function renderButton(
  state: ButtonSpringState,
  elements: NavButtonElements,
  reduced: boolean
): void {
  const { button, surface, icon } = elements;
  if (button === null) return;

  button.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0) translate(-50%, -50%)`;

  if (state.lastRenderedFollowing !== state.following) {
    state.lastRenderedFollowing = state.following;
    button.dataset['following'] = state.following ? 'true' : 'false';
  }

  if (reduced) {
    if (surface !== null) surface.style.transform = '';
    if (icon !== null) icon.style.transform = '';
    return;
  }

  const speed = Math.hypot(state.vx, state.vy);
  const stretch = speed > 14 ? Math.min(0.16, speed / 4200) : 0;

  if (surface !== null) {
    if (stretch > 0.001) {
      const angle = Math.atan2(state.vy, state.vx);
      const sx = (1 + stretch).toFixed(4);
      const sy = (1 - stretch * 0.42).toFixed(4);
      surface.style.transform = `scale(${state.scale.toFixed(4)}) rotate(${angle.toFixed(4)}rad) scale(${sx}, ${sy})`;
    } else if (Math.abs(state.scale - 1) > 0.001) {
      surface.style.transform = `scale(${state.scale.toFixed(4)})`;
    } else {
      surface.style.transform = '';
    }
  }

  if (icon !== null) {
    const leadX = clamp(state.vx * 0.0026, -2.5, 2.5);
    const leadY = clamp(state.vy * 0.0026, -2.5, 2.5);
    icon.style.transform =
      Math.abs(leadX) > 0.05 || Math.abs(leadY) > 0.05
        ? `translate3d(${leadX.toFixed(2)}px, ${leadY.toFixed(2)}px, 0)`
        : '';
  }
}

export interface NavMotionController {
  setTargets(targets: NavTargetsResult, options?: { snap?: boolean }): void;
  setElements(side: 'previous' | 'next', elements: NavButtonElements): void;
  setTrailCanvas(canvas: HTMLCanvasElement | null): void;
  resizeTrail(): void;
  destroy(): void;
}

/**
 * 详情页翻页按钮的二阶弹簧动效控制器：
 * 在 rAF 中以固定子步长驱动位置、液态拉伸、图标视差与灵动流光拖尾，避免每帧触发 React 重渲染。
 */
export function createNavMotionController(): NavMotionController {
  const states: Record<'previous' | 'next', ButtonSpringState> = {
    previous: createButtonState(1),
    next: createButtonState(-1)
  };
  const elements: Record<'previous' | 'next', NavButtonElements> = {
    previous: { button: null, surface: null, icon: null },
    next: { button: null, surface: null, icon: null }
  };

  let trailCanvas: HTMLCanvasElement | null = null;
  let trailCtx: CanvasRenderingContext2D | null = null;
  let trailCssWidth = 0;
  let trailCssHeight = 0;
  let trailDpr = 1;
  let lastDirtyRect: DirtyRect | null = null;
  let rafId: number | null = null;
  let lastTimestamp = 0;

  const syncTrailCanvasSize = (): boolean => {
    if (trailCanvas === null) return false;
    const width = trailCanvas.clientWidth;
    const height = trailCanvas.clientHeight;
    // 软光缎带与星屑在 1x 分辨率下肉眼差异极小，但 2K/4K 屏像素填充量可降至 1/4
    const dpr = 1;
    if (width <= 0 || height <= 0) return false;
    if (width !== trailCssWidth || height !== trailCssHeight || dpr !== trailDpr) {
      trailCssWidth = width;
      trailCssHeight = height;
      trailDpr = dpr;
      trailCanvas.width = Math.round(width * dpr);
      trailCanvas.height = Math.round(height * dpr);
      lastDirtyRect = null;
    }
    return true;
  };

  const clearTrailCanvas = (): void => {
    if (trailCtx === null || trailCssWidth <= 0 || trailCssHeight <= 0) return;
    trailCtx.setTransform(1, 0, 0, 1, 0, 0);
    trailCtx.clearRect(0, 0, trailCanvas?.width ?? 0, trailCanvas?.height ?? 0);
    lastDirtyRect = null;
  };

  const renderTrailFrame = (): void => {
    if (trailCanvas === null || trailCtx === null) return;
    if (!syncTrailCanvasSize()) return;
    trailCtx.setTransform(trailDpr, 0, 0, trailDpr, 0, 0);

    if (lastDirtyRect !== null) {
      trailCtx.clearRect(
        lastDirtyRect.left,
        lastDirtyRect.top,
        lastDirtyRect.right - lastDirtyRect.left,
        lastDirtyRect.bottom - lastDirtyRect.top
      );
    }

    const anyActive = hasActiveEffects(states.previous) || hasActiveEffects(states.next);
    if (!anyActive) {
      lastDirtyRect = null;
      return;
    }

    const nextDirtyRect = computeEffectsBounds(
      [states.previous, states.next],
      trailCssWidth,
      trailCssHeight
    );
    const palette = readTrailPalette();
    renderButtonTrail(trailCtx, states.previous, palette);
    renderButtonTrail(trailCtx, states.next, palette);
    lastDirtyRect = nextDirtyRect;
  };

  const stopLoop = (): void => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
      lastTimestamp = 0;
    }
  };

  const applyTarget = (
    side: 'previous' | 'next',
    target: NavButtonTarget,
    snap: boolean,
    reduced: boolean
  ): boolean => {
    const state = states[side];
    const prevFollowing = state.following;
    state.targetX = target.x;
    state.targetY = target.y;
    state.targetScale = target.following ? FOLLOW_SCALE : 1;
    state.following = target.following;

    if (!state.initialized || snap || reduced) {
      state.initialized = true;
      state.x = target.x;
      state.y = target.y;
      state.vx = 0;
      state.vy = 0;
      state.scale = reduced ? 1 : state.targetScale;
      state.vScale = 0;
      clearEffects(state);
      return true;
    }

    if (prevFollowing !== target.following) {
      const distance = Math.hypot(state.targetX - state.x, state.targetY - state.y);
      applyArcImpulse(state, target.following);
      if (elements[side].button?.disabled !== true && distance >= 24) {
        spawnRipple(state, target.following);
      }
    }
    return false;
  };

  const tick = (now: number): void => {
    const reduced = isReducedMotion();
    if (reduced) {
      for (const side of ['previous', 'next'] as const) {
        const state = states[side];
        state.x = state.targetX;
        state.y = state.targetY;
        state.vx = 0;
        state.vy = 0;
        state.scale = 1;
        state.vScale = 0;
        clearEffects(state);
        renderButton(state, elements[side], true);
      }
      clearTrailCanvas();
      stopLoop();
      return;
    }

    const frameDt =
      lastTimestamp === 0 ? FIXED_SUBSTEP : Math.min(MAX_FRAME_DT, (now - lastTimestamp) / 1000);
    lastTimestamp = now;

    const steps = Math.max(1, Math.ceil(frameDt / FIXED_SUBSTEP));
    const stepDt = frameDt / steps;

    let allSettled = true;
    for (const side of ['previous', 'next'] as const) {
      const state = states[side];
      const canEmit = elements[side].button?.disabled !== true;
      let sideSettled = true;
      for (let i = 0; i < steps; i += 1) {
        sideSettled = stepButtonSpring(state, stepDt);
        const speed = Math.hypot(state.vx, state.vy);
        if (canEmit && !sideSettled && speed > 14) {
          pushTrailPoint(state, speed);
        }
      }
      advanceEffects(state, frameDt, canEmit && !sideSettled);
      renderButton(state, elements[side], false);
      if (!sideSettled || hasActiveEffects(state)) {
        allSettled = false;
      }
    }

    renderTrailFrame();

    if (allSettled) {
      stopLoop();
    } else {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const ensureLoop = (): void => {
    if (rafId !== null) return;
    lastTimestamp = 0;
    rafId = window.requestAnimationFrame(tick);
  };

  return {
    setElements(side, nextElements) {
      elements[side] = nextElements;
      const state = states[side];
      if (state.initialized) {
        renderButton(state, nextElements, isReducedMotion());
      }
    },
    setTrailCanvas(canvas) {
      trailCanvas = canvas;
      trailCtx = canvas !== null ? canvas.getContext('2d') : null;
      trailCssWidth = 0;
      trailCssHeight = 0;
      syncTrailCanvasSize();
      clearTrailCanvas();
    },
    resizeTrail() {
      syncTrailCanvasSize();
      renderTrailFrame();
    },
    setTargets(targets, options) {
      const snap = options?.snap === true;
      const reduced = isReducedMotion();
      const prevSnapped = applyTarget('previous', targets.previous, snap, reduced);
      const nextSnapped = applyTarget('next', targets.next, snap, reduced);

      if (prevSnapped) {
        renderButton(states.previous, elements.previous, reduced);
      }
      if (nextSnapped) {
        renderButton(states.next, elements.next, reduced);
      }

      if (reduced || (prevSnapped && nextSnapped)) {
        clearTrailCanvas();
        stopLoop();
      } else {
        ensureLoop();
      }
    },
    destroy() {
      stopLoop();
      clearEffects(states.previous);
      clearEffects(states.next);
      clearTrailCanvas();
      trailCanvas = null;
      trailCtx = null;
    }
  };
}
