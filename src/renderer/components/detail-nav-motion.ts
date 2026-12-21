import type { NavButtonTarget, NavTargetsResult } from '@shared/viewer';

export interface NavButtonElements {
  button: HTMLButtonElement | null;
  surface: HTMLSpanElement | null;
  icon: HTMLSpanElement | null;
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
    sideSign
  };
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
  destroy(): void;
}

/**
 * 详情页翻页按钮的二阶弹簧动效控制器：
 * 在 rAF 中以固定子步长驱动位置、液态拉伸与图标视差，避免每帧触发 React 重渲染。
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

  let rafId: number | null = null;
  let lastTimestamp = 0;

  const stopLoop = (): void => {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
      lastTimestamp = 0;
    }
  };

  const applyTarget = (
    state: ButtonSpringState,
    target: NavButtonTarget,
    snap: boolean,
    reduced: boolean
  ): boolean => {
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
      return true;
    }

    if (prevFollowing !== target.following) {
      applyArcImpulse(state, target.following);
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
        renderButton(state, elements[side], true);
      }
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
      let sideSettled = true;
      for (let i = 0; i < steps; i += 1) {
        sideSettled = stepButtonSpring(state, stepDt);
      }
      renderButton(state, elements[side], false);
      if (!sideSettled) {
        allSettled = false;
      }
    }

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
    setTargets(targets, options) {
      const snap = options?.snap === true;
      const reduced = isReducedMotion();
      const prevSnapped = applyTarget(states.previous, targets.previous, snap, reduced);
      const nextSnapped = applyTarget(states.next, targets.next, snap, reduced);

      if (prevSnapped) {
        renderButton(states.previous, elements.previous, reduced);
      }
      if (nextSnapped) {
        renderButton(states.next, elements.next, reduced);
      }

      if (reduced || (prevSnapped && nextSnapped)) {
        stopLoop();
      } else {
        ensureLoop();
      }
    },
    destroy() {
      stopLoop();
    }
  };
}
