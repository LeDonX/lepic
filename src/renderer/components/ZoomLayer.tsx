import {
  clampViewerOffset,
  fitContentSize,
  stepZoom,
  type ViewerSize,
  type ViewerTransform,
  zoomAtPoint
} from '@shared/viewer';
import type { CSSProperties, MutableRefObject, PointerEvent, ReactElement, ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import styles from './DetailOverlay.module.css';

export interface ZoomLayerProps {
  /** 结果页缩略图 URL：sample 就绪前先显示，避免查看器首帧空白（DR-105） */
  previewSrc: string | null;
  /** 预览图 blob URL；未就绪时为 null（DR-028） */
  sampleSrc: string | null;
  /** 原图 blob URL；未就绪时为 null（DR-028） */
  originalSrc: string | null;
  /** 目标图片尺寸（像素），用于首帧即按加载完成后的适配尺寸展示 */
  contentSize?: ViewerSize;
  alt: string;
  transform: ViewerTransform;
  onTransformChange(next: ViewerTransform): void;
  onReset(): void;
  /** 读取当前图片在视口中的实际渲染矩形（含缩放、平移及未预设尺寸回退） */
  imageRectGetterRef?: MutableRefObject<(() => DOMRect | null) | null>;
  /** 图像解码完成时通知父级刷新几何边界 */
  onImageLoad?: () => void;
  /** 图像加载或解码失败时通知父级切换错误态并保留缩略图 */
  onImageError?: () => void;
  /** 拖拽开始/结束回调，用于拖动期间动态降级浮层模糊并暂停额外测量 */
  onDragStateChange?: (dragging: boolean) => void;
  /** 加载进度/错误浮层，不参与缩放变换 */
  children?: ReactNode;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
  latest: ViewerTransform;
  moved: boolean;
  bounds: { content: ViewerSize; viewport: ViewerSize } | null;
}

function formatStageTransform(transform: ViewerTransform): string {
  return `translate3d(${transform.offsetX}px, ${transform.offsetY}px, 0) scale(${transform.zoom})`;
}

/**
 * 02 §5.2：图片区支持滚轮缩放（以鼠标为锚点）、拖动、双击复位。
 * 原生 wheel 监听必须 `passive: false` 才能阻止默认滚动。
 * DR-028：图片经 store 产出 blob URL 展示；唯一例外是 DR-105 的结果页缩略图，
 * 它复用网格已加载的 `previewUrl` 作为 sample 就绪前的模糊占位（按最终尺寸展开）。
 */
export function ZoomLayer({
  previewSrc,
  sampleSrc,
  originalSrc,
  contentSize,
  alt,
  transform,
  onTransformChange,
  onReset,
  imageRectGetterRef,
  onImageLoad,
  onImageError,
  onDragStateChange,
  children
}: ZoomLayerProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const dragRafRef = useRef<number | null>(null);
  const [decodedSrc, setDecodedSrc] = useState<string | null>(null);

  const activeSrc = originalSrc ?? sampleSrc;
  const activeReady = activeSrc !== null && decodedSrc === activeSrc;
  const zoomed = transform.zoom > 1;
  const hasSizedAspect =
    contentSize !== undefined && contentSize.width > 0 && contentSize.height > 0;
  const frameStyle = hasSizedAspect
    ? ({ '--image-aspect': String(contentSize.width / contentSize.height) } as CSSProperties)
    : undefined;

  /** 读取预览区尺寸与图片 100% 时的 contain 展示尺寸，用于拖拽边界 */
  const measureBounds = useCallback((): { content: ViewerSize; viewport: ViewerSize } | null => {
    const canvas = containerRef.current;
    if (canvas === null) return null;
    const image = imageRef.current;
    const sourceSize =
      contentSize !== undefined && contentSize.width > 0 && contentSize.height > 0
        ? contentSize
        : image !== null && image.naturalWidth > 0 && image.naturalHeight > 0
          ? { width: image.naturalWidth, height: image.naturalHeight }
          : null;
    if (sourceSize === null) return null;

    const viewport = { width: canvas.clientWidth, height: canvas.clientHeight };
    const content = fitContentSize(sourceSize, viewport);
    return { content, viewport };
  }, [contentSize]);

  const clampTransform = useCallback(
    (next: ViewerTransform): ViewerTransform => {
      const bounds = measureBounds();
      if (bounds === null) return next;
      return clampViewerOffset(next, bounds.content, bounds.viewport);
    },
    [measureBounds]
  );

  useEffect(() => {
    if (imageRectGetterRef === undefined) return;
    imageRectGetterRef.current = () => {
      const frame = frameRef.current;
      if (frame === null) return null;
      if (frame.dataset['sized'] === 'false') {
        const img = imageRef.current;
        if (img !== null && img.naturalWidth > 0) {
          return img.getBoundingClientRect();
        }
      }
      return frame.getBoundingClientRect();
    };
    return () => {
      imageRectGetterRef.current = null;
    };
  }, [imageRectGetterRef]);

  // 键盘缩放、图片替换后兜底：任何来源的变换都收回到图片边界内
  useEffect(() => {
    const clamped = clampTransform(transform);
    if (clamped !== transform) onTransformChange(clamped);
  }, [activeSrc, clampTransform, onTransformChange, previewSrc, transform]);

  useEffect(() => {
    const element = containerRef.current;
    if (element === null) return;

    const handleWheel = (event: WheelEvent): void => {
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const pointer = {
        x: event.clientX - rect.left - rect.width / 2,
        y: event.clientY - rect.top - rect.height / 2
      };
      const baseTransform = dragRef.current?.latest ?? transform;
      const nextZoom = stepZoom(baseTransform.zoom, event.deltaY < 0 ? 1 : -1);
      const nextTransform = clampTransform(
        zoomAtPoint(baseTransform, nextZoom, pointer, { x: 0, y: 0 })
      );
      if (dragRef.current !== null) {
        dragRef.current.latest = nextTransform;
        dragRef.current.offsetX = nextTransform.offsetX;
        dragRef.current.offsetY = nextTransform.offsetY;
        dragRef.current.startX = event.clientX;
        dragRef.current.startY = event.clientY;
        dragRef.current.moved = false;
      }
      onTransformChange(nextTransform);
    };

    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      element.removeEventListener('wheel', handleWheel);
    };
  }, [clampTransform, onTransformChange, transform]);

  useEffect(() => {
    return () => {
      if (dragRafRef.current !== null) {
        window.cancelAnimationFrame(dragRafRef.current);
        dragRafRef.current = null;
      }
      if (dragRef.current !== null) {
        dragRef.current = null;
        onDragStateChange?.(false);
      }
    };
  }, [onDragStateChange]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    if (!zoomed || event.button !== 0) return;
    if (dragRafRef.current !== null) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: transform.offsetX,
      offsetY: transform.offsetY,
      latest: transform,
      moved: false,
      bounds: measureBounds()
    };
    onDragStateChange?.(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current;
    if (drag === null || drag.pointerId !== event.pointerId) return;

    const candidate: ViewerTransform = {
      ...drag.latest,
      offsetX: drag.offsetX + event.clientX - drag.startX,
      offsetY: drag.offsetY + event.clientY - drag.startY
    };
    const next =
      drag.bounds === null
        ? candidate
        : clampViewerOffset(candidate, drag.bounds.content, drag.bounds.viewport);
    if (next.offsetX === drag.latest.offsetX && next.offsetY === drag.latest.offsetY) return;

    drag.latest = next;
    drag.moved = true;
    if (dragRafRef.current === null) {
      dragRafRef.current = window.requestAnimationFrame(() => {
        dragRafRef.current = null;
        const activeDrag = dragRef.current;
        const stage = stageRef.current;
        if (activeDrag !== null && stage !== null) {
          stage.style.transform = formatStageTransform(activeDrag.latest);
        }
      });
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current;
    if (drag === null || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (dragRafRef.current !== null) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (drag.moved && stageRef.current !== null) {
      stageRef.current.style.transform = formatStageTransform(drag.latest);
    }
    onDragStateChange?.(false);
    if (drag.moved) {
      onTransformChange(drag.latest);
    }
  };

  return (
    <div
      ref={containerRef}
      className={styles.canvas}
      data-zoomed={zoomed}
      role="group"
      aria-label="图片缩放区"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDoubleClick={onReset}
    >
      <div
        ref={stageRef}
        className={styles.stage}
        style={{
          transform: formatStageTransform(transform)
        }}
      >
        <div
          ref={frameRef}
          className={styles.imageFrame}
          data-sized={hasSizedAspect ? 'true' : 'false'}
          style={frameStyle}
        >
          {previewSrc === null && !activeReady ? <div className={styles.imageEmpty} /> : null}
          {activeSrc !== null ? (
            <img
              key={activeSrc}
              ref={imageRef}
              className={styles.image}
              src={activeSrc}
              alt={alt}
              draggable={false}
              onLoad={() => {
                setDecodedSrc(activeSrc);
                onImageLoad?.();
              }}
              onError={() => onImageError?.()}
            />
          ) : null}
          {previewSrc !== null ? (
            <img
              key={previewSrc}
              className={styles.imagePlaceholder}
              data-fading={activeReady ? 'true' : undefined}
              src={previewSrc}
              alt={activeSrc === null ? alt : ''}
              aria-hidden={activeSrc !== null ? true : undefined}
              draggable={false}
            />
          ) : null}
        </div>
      </div>
      {children}
    </div>
  );
}
