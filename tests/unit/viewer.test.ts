import {
  clampViewerOffset,
  clampZoom,
  computeNavTargets,
  fitContentSize,
  formatFileSize,
  NAV_SAFE_CENTER_OFFSET,
  progressPercent,
  resetViewerTransform,
  stepIndex,
  stepZoom,
  VIEWER_MAX_ZOOM,
  VIEWER_MIN_ZOOM,
  zoomAtPoint
} from '@shared/viewer';
import { describe, expect, it } from 'vitest';

describe('查看器缩放', () => {
  it('clampZoom 限制在 1–4 倍，非法值回到 1', () => {
    expect(clampZoom(0.1)).toBe(VIEWER_MIN_ZOOM);
    expect(clampZoom(10)).toBe(VIEWER_MAX_ZOOM);
    expect(clampZoom(Number.NaN)).toBe(1);
    expect(clampZoom(2)).toBe(2);
  });

  it('stepZoom 每次 ±0.25，最小停在默认大小', () => {
    expect(stepZoom(1, 1)).toBe(1.25);
    expect(stepZoom(1, -1)).toBe(VIEWER_MIN_ZOOM);
    expect(stepZoom(1.25, -1)).toBe(VIEWER_MIN_ZOOM);
    expect(stepZoom(VIEWER_MAX_ZOOM, 1)).toBe(VIEWER_MAX_ZOOM);
    expect(stepZoom(VIEWER_MIN_ZOOM, -1)).toBe(VIEWER_MIN_ZOOM);
  });

  it('zoomAtPoint 保持鼠标下的图像点不动（02 §5.2）', () => {
    const current = resetViewerTransform();
    const pointer = { x: 100, y: 50 };
    const next = zoomAtPoint(current, 2, pointer, { x: 0, y: 0 });

    // 放大前图像点在 (100, 50)，放大后应为 offset + 2 * (100, 50) = (100, 50)
    expect(next.zoom).toBe(2);
    expect(next.offsetX).toBe(-100);
    expect(next.offsetY).toBe(-50);
    expect(next.offsetX + 2 * pointer.x).toBe(pointer.x);
    expect(next.offsetY + 2 * pointer.y).toBe(pointer.y);
  });

  it('zoomAtPoint 在相同缩放时保持偏移不变', () => {
    const current = { zoom: 2, offsetX: 12, offsetY: -8 };
    expect(zoomAtPoint(current, 2, { x: 30, y: 40 }, { x: 0, y: 0 })).toEqual(current);
  });

  it('缩小到默认大小时重置偏移（不产生负缩放）', () => {
    const current = { zoom: 2, offsetX: 120, offsetY: -80 };
    const next = zoomAtPoint(current, 1, { x: 50, y: 30 }, { x: 0, y: 0 });

    expect(next).toEqual({ zoom: VIEWER_MIN_ZOOM, offsetX: 0, offsetY: 0 });
  });
});

describe('查看器拖拽边界（02 §5.2）', () => {
  it('fitContentSize 按 contain 等比适配', () => {
    const fitted = fitContentSize({ width: 2000, height: 3000 }, { width: 1000, height: 800 });

    expect(fitted.width).toBeCloseTo(533.33, 2);
    expect(fitted.height).toBe(800);
  });

  it('任一尺寸非法时返回 0', () => {
    expect(fitContentSize({ width: 0, height: 300 }, { width: 1000, height: 800 })).toEqual({
      width: 0,
      height: 0
    });
    expect(fitContentSize({ width: 200, height: 200 }, { width: 0, height: 0 })).toEqual({
      width: 0,
      height: 0
    });
  });

  it('100% 缩放时偏移被强制归零', () => {
    const content = { width: 800, height: 400 };
    const viewport = { width: 1000, height: 800 };

    expect(clampViewerOffset({ zoom: 1, offsetX: 50, offsetY: 20 }, content, viewport)).toEqual({
      zoom: 1,
      offsetX: 0,
      offsetY: 0
    });
  });

  it('放大后最多拖到图片边缘与预览区边缘对齐', () => {
    const content = { width: 800, height: 400 };
    const viewport = { width: 1000, height: 800 };

    // 2 倍：1600×800，左右各余 300 可拖，高度正好填满
    expect(clampViewerOffset({ zoom: 2, offsetX: 900, offsetY: 100 }, content, viewport)).toEqual({
      zoom: 2,
      offsetX: 300,
      offsetY: 0
    });
    expect(clampViewerOffset({ zoom: 2, offsetX: -120, offsetY: 0 }, content, viewport)).toEqual({
      zoom: 2,
      offsetX: -120,
      offsetY: 0
    });
  });

  it('已在边界内时保持原对象引用', () => {
    const current = { zoom: 2, offsetX: 100, offsetY: 0 };
    expect(
      clampViewerOffset(current, { width: 800, height: 400 }, { width: 1000, height: 800 })
    ).toBe(current);
  });
});

describe('查看器切图', () => {
  it('stepIndex 在边界返回 null，不循环', () => {
    expect(stepIndex(0, -1, 3)).toBeNull();
    expect(stepIndex(0, 1, 3)).toBe(1);
    expect(stepIndex(2, 1, 3)).toBeNull();
    expect(stepIndex(2, -1, 3)).toBe(1);
  });
});

describe('图片加载进度（DR-028）', () => {
  it('有总长时返回整数百分比并封顶 100', () => {
    expect(progressPercent(0, 1000)).toBe(0);
    expect(progressPercent(500, 1000)).toBe(50);
    expect(progressPercent(999, 1000)).toBe(99);
    expect(progressPercent(1000, 1000)).toBe(100);
    expect(progressPercent(1200, 1000)).toBe(100);
  });

  it('无总长、非法总长或非法已加载时退化为不确定进度', () => {
    expect(progressPercent(500, null)).toBeNull();
    expect(progressPercent(500, 0)).toBeNull();
    expect(progressPercent(500, -1)).toBeNull();
    expect(progressPercent(500, Number.NaN)).toBeNull();
    expect(progressPercent(-1, 1000)).toBe(0);
    expect(progressPercent(Number.NaN, 1000)).toBe(0);
  });

  it('formatFileSize 输出 B / KB / MB', () => {
    expect(formatFileSize(512)).toBe('512B');
    expect(formatFileSize(917952)).toBe('896.4KB');
    expect(formatFileSize(12 * 1024 * 1024)).toBe('12MB');
    expect(formatFileSize(-1)).toBe('未知');
  });
});

describe('详情页翻页按钮位置与磁吸追随', () => {
  const baseViewport = { width: 1200, height: 800 };
  const portraitImage = { left: 400, top: 0, right: 800, bottom: 800 };

  it('无光标时居中停在图片边界与窗口边界之间', () => {
    const result = computeNavTargets({
      viewport: baseViewport,
      imageRect: portraitImage,
      infoRect: null,
      topBarRect: null,
      dockRect: null,
      queueRect: null,
      windowControlsRect: null,
      pointer: null,
      canPrev: true,
      canNext: true
    });

    expect(result.previous).toEqual({ x: 200, y: 400, following: false });
    expect(result.next).toEqual({ x: 1000, y: 400, following: false });
  });

  it('宽图贴边时左右按钮回退到安全边距，不挤出窗口', () => {
    const result = computeNavTargets({
      viewport: baseViewport,
      imageRect: { left: 10, top: 100, right: 1190, bottom: 700 },
      infoRect: null,
      topBarRect: null,
      dockRect: null,
      queueRect: null,
      windowControlsRect: null,
      pointer: null,
      canPrev: true,
      canNext: true
    });

    expect(result.previous).toEqual({ x: NAV_SAFE_CENTER_OFFSET, y: 400, following: false });
    expect(result.next).toEqual({
      x: baseViewport.width - NAV_SAFE_CENTER_OFFSET,
      y: 400,
      following: false
    });
  });

  it('信息面板展开时右侧按钮居中在图片右缘与面板左缘之间，重叠时紧贴面板左侧', () => {
    const infoRect = { left: 960, top: 200, right: 1184, bottom: 740 };
    const narrowResult = computeNavTargets({
      viewport: baseViewport,
      imageRect: { left: 320, top: 0, right: 720, bottom: 800 },
      infoRect,
      topBarRect: null,
      dockRect: null,
      queueRect: null,
      windowControlsRect: null,
      pointer: null,
      canPrev: true,
      canNext: true
    });
    expect(narrowResult.next).toEqual({ x: 840, y: 400, following: false });

    const wideResult = computeNavTargets({
      viewport: baseViewport,
      imageRect: { left: 100, top: 0, right: 1100, bottom: 800 },
      infoRect,
      topBarRect: null,
      dockRect: null,
      queueRect: null,
      windowControlsRect: null,
      pointer: null,
      canPrev: true,
      canNext: true
    });
    expect(wideResult.next).toEqual({
      x: infoRect.left - NAV_SAFE_CENTER_OFFSET,
      y: 400,
      following: false
    });
  });

  it('光标进入左/右留白区时对应按钮追随光标，另一侧保持居中', () => {
    const leftFollow = computeNavTargets({
      viewport: baseViewport,
      imageRect: portraitImage,
      infoRect: null,
      topBarRect: null,
      dockRect: null,
      queueRect: null,
      windowControlsRect: null,
      pointer: { x: 150, y: 220 },
      canPrev: true,
      canNext: true
    });
    expect(leftFollow.previous).toEqual({ x: 150, y: 220, following: true });
    expect(leftFollow.next).toEqual({ x: 1000, y: 400, following: false });

    const rightFollow = computeNavTargets({
      viewport: baseViewport,
      imageRect: portraitImage,
      infoRect: null,
      topBarRect: null,
      dockRect: null,
      queueRect: null,
      windowControlsRect: null,
      pointer: { x: 1050, y: 610 },
      canPrev: true,
      canNext: true
    });
    expect(rightFollow.previous).toEqual({ x: 200, y: 400, following: false });
    expect(rightFollow.next).toEqual({ x: 1050, y: 610, following: true });
  });

  it('光标进入图片或信息面板/操作区时自动回到居中状态', () => {
    const infoRect = { left: 880, top: 200, right: 1184, bottom: 740 };
    const overImage = computeNavTargets({
      viewport: baseViewport,
      imageRect: portraitImage,
      infoRect,
      topBarRect: null,
      dockRect: null,
      queueRect: null,
      windowControlsRect: null,
      pointer: { x: 520, y: 360 },
      canPrev: true,
      canNext: true
    });
    expect(overImage.previous).toEqual({ x: 200, y: 400, following: false });
    expect(overImage.next).toEqual({ x: 840, y: 400, following: false });

    const overInfo = computeNavTargets({
      viewport: baseViewport,
      imageRect: portraitImage,
      infoRect,
      topBarRect: null,
      dockRect: null,
      queueRect: null,
      windowControlsRect: null,
      pointer: { x: 950, y: 420 },
      canPrev: true,
      canNext: true
    });
    expect(overInfo.next).toEqual({ x: 840, y: 400, following: false });

    const overTopBar = computeNavTargets({
      viewport: baseViewport,
      imageRect: portraitImage,
      infoRect: null,
      topBarRect: { left: 12, top: 12, right: 148, bottom: 56 },
      dockRect: null,
      queueRect: null,
      windowControlsRect: null,
      pointer: { x: 60, y: 32 },
      canPrev: true,
      canNext: true
    });
    expect(overTopBar.previous).toEqual({ x: 200, y: 400, following: false });
  });

  it('禁用方向或留白过窄时不触发追随，近窗边追随保留防裁切边距', () => {
    const disabledPrev = computeNavTargets({
      viewport: baseViewport,
      imageRect: portraitImage,
      infoRect: null,
      topBarRect: null,
      dockRect: null,
      queueRect: null,
      windowControlsRect: null,
      pointer: { x: 150, y: 200 },
      canPrev: false,
      canNext: true
    });
    expect(disabledPrev.previous.following).toBe(false);

    const edgeClamped = computeNavTargets({
      viewport: baseViewport,
      imageRect: portraitImage,
      infoRect: null,
      topBarRect: null,
      dockRect: null,
      queueRect: null,
      windowControlsRect: null,
      pointer: { x: 4, y: 6 },
      canPrev: true,
      canNext: true
    });
    expect(edgeClamped.previous).toEqual({ x: 28, y: 28, following: true });
  });
});
