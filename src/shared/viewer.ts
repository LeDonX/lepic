/** 02 §5.2：滚轮与快捷键共享的缩放范围；最小为默认适应尺寸，不允许缩得更小 */
export const VIEWER_MIN_ZOOM = 1;
export const VIEWER_MAX_ZOOM = 4;
export const VIEWER_ZOOM_STEP = 0.25;

/** 变换值以容器中心为原点：offset 为屏幕像素，zoom 为相对适配尺寸的倍数 */
export interface ViewerTransform {
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export interface ViewerPoint {
  x: number;
  y: number;
}

export interface ViewerSize {
  width: number;
  height: number;
}

export interface ViewerRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export const NAV_BUTTON_RADIUS = 20;
export const NAV_EDGE_MARGIN = 12;
export const NAV_SAFE_CENTER_OFFSET = NAV_BUTTON_RADIUS + NAV_EDGE_MARGIN;
export const NAV_FOLLOW_EDGE_PAD = 8;
export const NAV_MIN_GUTTER_WIDTH = 24;

export interface NavLayoutInput {
  viewport: ViewerSize;
  imageRect: ViewerRect;
  infoRect: ViewerRect | null;
  topBarRect: ViewerRect | null;
  dockRect: ViewerRect | null;
  queueRect: ViewerRect | null;
  windowControlsRect: ViewerRect | null;
  pointer: ViewerPoint | null;
  canPrev: boolean;
  canNext: boolean;
  minGutterWidth?: number;
}

export interface NavButtonTarget {
  x: number;
  y: number;
  following: boolean;
}

export interface NavTargetsResult {
  previous: NavButtonTarget;
  next: NavButtonTarget;
}

function clampNumber(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(max, Math.max(min, value));
}

function pointInRect(point: ViewerPoint, rect: ViewerRect, pad = 0): boolean {
  return (
    point.x >= rect.left - pad &&
    point.x <= rect.right + pad &&
    point.y >= rect.top - pad &&
    point.y <= rect.bottom + pad
  );
}

/**
 * 计算详情页左右翻页按钮的目标位置与磁吸追随状态：
 * - 静止/离开两侧空白区（进入图片、信息面板、操作坞、顶部栏或队列）时，
 *   停在图片边界与窗口边界（或右侧信息面板左边界）之间的水平垂直居中位置；
 * - 光标进入左右空白区且对应方向可翻页时，按钮主动追随到光标位置并带安全边距限位。
 */
export function computeNavTargets(input: NavLayoutInput): NavTargetsResult {
  const {
    viewport,
    imageRect,
    infoRect,
    topBarRect,
    dockRect,
    queueRect,
    windowControlsRect,
    pointer,
    canPrev,
    canNext,
    minGutterWidth = NAV_MIN_GUTTER_WIDTH
  } = input;

  if (viewport.width <= 0 || viewport.height <= 0) {
    return {
      previous: { x: NAV_SAFE_CENTER_OFFSET, y: NAV_SAFE_CENTER_OFFSET, following: false },
      next: { x: NAV_SAFE_CENTER_OFFSET, y: NAV_SAFE_CENTER_OFFSET, following: false }
    };
  }

  const maxSafeX = Math.max(NAV_SAFE_CENTER_OFFSET, viewport.width - NAV_SAFE_CENTER_OFFSET);
  const maxSafeY = Math.max(NAV_SAFE_CENTER_OFFSET, viewport.height - NAV_SAFE_CENTER_OFFSET);
  const restY = clampNumber(viewport.height / 2, NAV_SAFE_CENTER_OFFSET, maxSafeY);

  // 左侧静止居中：窗口左边 (0) 与图片左边界之间，保底不小于安全边距
  const leftGutterEnd = clampNumber(imageRect.left, 0, viewport.width);
  const leftRestX = clampNumber(
    Math.max(NAV_SAFE_CENTER_OFFSET, leftGutterEnd / 2),
    NAV_SAFE_CENTER_OFFSET,
    maxSafeX
  );

  // 右侧静止居中：图片右边界与右侧边界（信息面板左缘或窗口右缘）之间
  const rightOuterBound =
    infoRect !== null ? clampNumber(infoRect.left, 0, viewport.width) : viewport.width;
  const rightGutterStart = clampNumber(imageRect.right, 0, rightOuterBound);
  const maxRightRestX = rightOuterBound - NAV_SAFE_CENTER_OFFSET;
  const rightRestX = clampNumber(
    Math.min(maxRightRestX, (rightGutterStart + rightOuterBound) / 2),
    NAV_SAFE_CENTER_OFFSET,
    maxSafeX
  );

  const previous: NavButtonTarget = { x: leftRestX, y: restY, following: false };
  const next: NavButtonTarget = { x: rightRestX, y: restY, following: false };

  if (pointer === null) {
    return { previous, next };
  }

  const inViewport =
    pointer.x >= 0 && pointer.x <= viewport.width && pointer.y >= 0 && pointer.y <= viewport.height;
  if (!inViewport) {
    return { previous, next };
  }

  // 光标位于图片、信息面板或周边交互控件内时，回到居中状态
  const blocked =
    pointInRect(pointer, imageRect) ||
    (infoRect !== null && pointInRect(pointer, infoRect, 4)) ||
    (topBarRect !== null && pointInRect(pointer, topBarRect, 8)) ||
    (dockRect !== null && pointInRect(pointer, dockRect, 10)) ||
    (queueRect !== null && pointInRect(pointer, queueRect, 8)) ||
    (windowControlsRect !== null && pointInRect(pointer, windowControlsRect, 6));

  if (blocked) {
    return { previous, next };
  }

  const followMinX = NAV_FOLLOW_EDGE_PAD + NAV_BUTTON_RADIUS;
  const followMaxX = Math.max(followMinX, viewport.width - followMinX);
  const followMinY = NAV_FOLLOW_EDGE_PAD + NAV_BUTTON_RADIUS;
  const followMaxY = Math.max(followMinY, viewport.height - followMinY);
  const clampedPointerY = clampNumber(pointer.y, followMinY, followMaxY);

  // 左侧空白区追随
  if (canPrev && leftGutterEnd >= minGutterWidth && pointer.x < imageRect.left) {
    previous.x = clampNumber(pointer.x, followMinX, followMaxX);
    previous.y = clampedPointerY;
    previous.following = true;
    return { previous, next };
  }

  // 右侧空白区追随（信息面板打开时避开面板区域，且面板上方空域不越过图片）
  const hasRightGutter = rightOuterBound - Math.max(0, imageRect.right) >= minGutterWidth;
  const aboveInfoClearance =
    infoRect !== null && pointer.y < infoRect.top - (NAV_BUTTON_RADIUS + 4);
  const inRightSpace =
    pointer.x > imageRect.right &&
    (infoRect === null || pointer.x < infoRect.left || (hasRightGutter && aboveInfoClearance));

  if (canNext && hasRightGutter && inRightSpace) {
    const sideMaxX =
      infoRect !== null && !aboveInfoClearance
        ? Math.max(followMinX, infoRect.left - 4 - NAV_BUTTON_RADIUS)
        : followMaxX;
    next.x = clampNumber(pointer.x, followMinX, Math.min(followMaxX, sideMaxX));
    next.y = clampedPointerY;
    next.following = true;
  }

  return { previous, next };
}

/** 02 §5.2：把图片按 contain 适配到预览区后的展示尺寸（100% 缩放时） */
export function fitContentSize(content: ViewerSize, viewport: ViewerSize): ViewerSize {
  if (content.width <= 0 || content.height <= 0 || viewport.width <= 0 || viewport.height <= 0) {
    return { width: 0, height: 0 };
  }

  const scale = Math.min(viewport.width / content.width, viewport.height / content.height);
  return { width: content.width * scale, height: content.height * scale };
}

/** 02 §5.2：拖拽边界——放大后最多拖到图片边缘与预览区边缘对齐 */
export function clampViewerOffset(
  transform: ViewerTransform,
  content: ViewerSize,
  viewport: ViewerSize
): ViewerTransform {
  const zoom = clampZoom(transform.zoom);
  const maxX = Math.max(0, (content.width * zoom - viewport.width) / 2);
  const maxY = Math.max(0, (content.height * zoom - viewport.height) / 2);
  const offsetX = Math.min(maxX, Math.max(-maxX, transform.offsetX));
  const offsetY = Math.min(maxY, Math.max(-maxY, transform.offsetY));

  if (offsetX === transform.offsetX && offsetY === transform.offsetY && zoom === transform.zoom) {
    return transform;
  }
  return { zoom, offsetX, offsetY };
}

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.min(VIEWER_MAX_ZOOM, Math.max(VIEWER_MIN_ZOOM, zoom));
}

export function resetViewerTransform(): ViewerTransform {
  return { zoom: 1, offsetX: 0, offsetY: 0 };
}

export function stepZoom(zoom: number, direction: 1 | -1): number {
  return clampZoom(zoom + direction * VIEWER_ZOOM_STEP);
}

/**
 * 以鼠标为锚点缩放：保持指针下的图像点不动（02 §5.2）。
 * pointer 与 center 使用同一坐标系（容器中心为原点），因此调用方传 center=(0,0)。
 */
export function zoomAtPoint(
  current: ViewerTransform,
  nextZoom: number,
  pointer: ViewerPoint,
  center: ViewerPoint
): ViewerTransform {
  const fromZoom = clampZoom(current.zoom);
  const toZoom = clampZoom(nextZoom);
  if (toZoom === fromZoom) return { ...current, zoom: toZoom };

  // 缩到最小即回到默认适应尺寸：一并清空拖动偏移，避免图片偏出画布
  if (toZoom <= VIEWER_MIN_ZOOM) {
    return { zoom: VIEWER_MIN_ZOOM, offsetX: 0, offsetY: 0 };
  }

  const ratio = 1 - toZoom / fromZoom;
  return {
    zoom: toZoom,
    offsetX: current.offsetX + (pointer.x - center.x - current.offsetX) * ratio,
    offsetY: current.offsetY + (pointer.y - center.y - current.offsetY) * ratio
  };
}

/** 02 §5.3：上一张/下一张，越界返回 null（不循环） */
export function stepIndex(current: number, delta: -1 | 1, total: number): number | null {
  const next = current + delta;
  if (!Number.isInteger(next) || next < 0 || next >= total) return null;
  return next;
}

/** 02 §5.1 / DR-028：Content-Length 缺失时返回 null，由 UI 展示不确定进度 */
export function progressPercent(loaded: number, total: number | null): number | null {
  if (total === null || !Number.isFinite(total) || total <= 0) return null;
  if (!Number.isFinite(loaded) || loaded <= 0) return 0;
  return Math.min(100, Math.floor((loaded / total) * 100));
}

/** 917952 → 896.4KB；用于信息栏展示 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '未知';
  if (bytes < 1024) return `${Math.round(bytes)}B`;

  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) return `${trimFixed(kilobytes)}KB`;

  return `${trimFixed(kilobytes / 1024)}MB`;
}

function trimFixed(value: number): string {
  return value.toFixed(1).replace(/\.0$/, '');
}
