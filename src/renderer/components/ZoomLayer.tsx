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
  /** 加载进度/错误浮层，不参与缩放变换 */
  children?: ReactNode;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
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
  children
}: ZoomLayerProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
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
      const nextZoom = stepZoom(transform.zoom, event.deltaY < 0 ? 1 : -1);
      onTransformChange(clampTransform(zoomAtPoint(transform, nextZoom, pointer, { x: 0, y: 0 })));
    };

    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      element.removeEventListener('wheel', handleWheel);
    };
  }, [clampTransform, onTransformChange, transform]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    if (!zoomed || event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: transform.offsetX,
      offsetY: transform.offsetY
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    const drag = dragRef.current;
    if (drag === null || drag.pointerId !== event.pointerId) return;

    onTransformChange(
      clampTransform({
        ...transform,
        offsetX: drag.offsetX + event.clientX - drag.startX,
        offsetY: drag.offsetY + event.clientY - drag.startY
      })
    );
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>): void => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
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
        className={styles.stage}
        style={{
          transform: `translate(${transform.offsetX}px, ${transform.offsetY}px) scale(${transform.zoom})`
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
              data-pending={previewSrc !== null && !activeReady ? 'true' : undefined}
              src={activeSrc}
              alt={alt}
              draggable={false}
              onLoad={() => {
                setDecodedSrc(activeSrc);
                onImageLoad?.();
              }}
              onError={() => setDecodedSrc(activeSrc)}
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
