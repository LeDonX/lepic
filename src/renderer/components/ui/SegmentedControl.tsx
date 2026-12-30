import type { PointerEvent, ReactElement, ReactNode } from 'react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import styles from './SegmentedControl.module.css';

export interface SegmentedControlOption<Value extends string> {
  value: Value;
  label: ReactNode;
  disabled?: boolean;
  title?: string;
}

export interface SegmentedControlProps<Value extends string> {
  value: Value;
  options: readonly SegmentedControlOption<Value>[];
  onValueChange(value: Value): void;
  disabled?: boolean;
  className?: string;
  'aria-label': string;
}

interface ItemMetric<Value extends string> {
  value: Value;
  left: number;
  width: number;
  center: number;
}

interface DragSession<Value extends string> {
  pointerId: number;
  startX: number;
  grabOffset: number;
  dragging: boolean;
  metrics: ItemMetric<Value>[];
  minX: number;
  maxRight: number;
  targetValue: Value;
}

const DRAG_THRESHOLD_PX = 4;

export function SegmentedControl<Value extends string>({
  value,
  options,
  onValueChange,
  disabled = false,
  className,
  'aria-label': label
}: SegmentedControlProps<Value>): ReactElement {
  const rootRef = useRef<HTMLDivElement>(null);
  const thumbLayerRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Partial<Record<Value, HTMLButtonElement | null>>>({});
  const hasMeasuredRef = useRef(false);
  const dragRef = useRef<DragSession<Value> | null>(null);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
  const [dragHover, setDragHover] = useState<Value | null>(null);

  const syncThumb = useCallback(() => {
    if (dragRef.current?.dragging) return;
    const root = rootRef.current;
    const thumb = thumbRef.current;
    const activeButton = itemRefs.current[value];
    if (!root || !thumb || !activeButton) return;

    const originX = thumbLayerRef.current?.offsetLeft ?? 0;
    const originY = thumbLayerRef.current?.offsetTop ?? 0;
    thumb.style.setProperty('--thumb-x', `${activeButton.offsetLeft - originX}px`);
    thumb.style.setProperty('--thumb-y', `${activeButton.offsetTop - originY}px`);
    thumb.style.setProperty('--thumb-w', `${activeButton.offsetWidth}px`);
    thumb.style.setProperty('--thumb-h', `${activeButton.offsetHeight}px`);

    if (!hasMeasuredRef.current) {
      hasMeasuredRef.current = true;
      root.dataset.thumbReady = 'true';
    }
  }, [value]);

  useLayoutEffect(() => {
    syncThumb();
  }, [syncThumb, options]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      syncThumb();
    });
    observer.observe(root);
    return () => {
      observer.disconnect();
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
    };
  }, [syncThumb]);

  const measureEnabledMetrics = (): ItemMetric<Value>[] => {
    const metrics: ItemMetric<Value>[] = [];
    for (const option of options) {
      if (disabled || option.disabled) continue;
      const button = itemRefs.current[option.value];
      if (!button) continue;
      metrics.push({
        value: option.value,
        left: button.offsetLeft,
        width: button.offsetWidth,
        center: button.offsetLeft + button.offsetWidth / 2
      });
    }
    return metrics;
  };

  const interpolateThumbWidth = (center: number, metrics: readonly ItemMetric<Value>[]): number => {
    const first = metrics[0];
    const last = metrics[metrics.length - 1];
    if (!first || !last) return 0;
    if (center <= first.center) return first.width;
    if (center >= last.center) return last.width;

    for (let i = 0; i < metrics.length - 1; i += 1) {
      const a = metrics[i]!;
      const b = metrics[i + 1]!;
      if (center >= a.center && center <= b.center) {
        const span = b.center - a.center;
        const t = span > 0 ? (center - a.center) / span : 0;
        return a.width + (b.width - a.width) * t;
      }
    }
    return first.width;
  };

  const findClosestOption = (
    center: number,
    metrics: readonly ItemMetric<Value>[]
  ): ItemMetric<Value> | undefined => {
    let best = metrics[0];
    let bestDist = best ? Math.abs(center - best.center) : Infinity;
    for (let i = 1; i < metrics.length; i += 1) {
      const candidate = metrics[i]!;
      const dist = Math.abs(center - candidate.center);
      if (dist < bestDist) {
        best = candidate;
        bestDist = dist;
      }
    }
    return best;
  };

  const applyDragPosition = (clientX: number, session: DragSession<Value>): void => {
    const root = rootRef.current;
    const thumb = thumbRef.current;
    if (!root || !thumb) return;
    const rootRect = root.getBoundingClientRect();
    const localX = clientX - rootRect.left - root.clientLeft;
    const first = session.metrics[0];
    if (!first) return;

    // 先以近似中心估算当前插值宽度，再把滑块约束在轨道有效范围内
    const approxCenter = localX - session.grabOffset + first.width / 2;
    const thumbWidth = interpolateThumbWidth(approxCenter, session.metrics);
    const maxX = Math.max(session.minX, session.maxRight - thumbWidth);
    const x = Math.max(session.minX, Math.min(localX - session.grabOffset, maxX));
    const thumbCenter = x + thumbWidth / 2;
    const matched = findClosestOption(thumbCenter, session.metrics);
    const originX = thumbLayerRef.current?.offsetLeft ?? 0;

    thumb.style.setProperty('--thumb-x', `${x - originX}px`);
    thumb.style.setProperty('--thumb-w', `${thumbWidth}px`);

    if (matched && matched.value !== session.targetValue) {
      session.targetValue = matched.value;
      setDragHover(matched.value);
    }
  };

  const endDrag = (commit: boolean): void => {
    const root = rootRef.current;
    const session = dragRef.current;
    if (!session) return;

    const wasDragging = session.dragging;
    const nextValue = session.targetValue;
    dragRef.current = null;
    if (root) {
      delete root.dataset.dragging;
      if (root.hasPointerCapture?.(session.pointerId)) {
        try {
          root.releasePointerCapture(session.pointerId);
        } catch {
          // 忽略已释放的指针捕获
        }
      }
    }
    setDragHover(null);

    if (wasDragging) {
      suppressClickRef.current = true;
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
      suppressTimerRef.current = window.setTimeout(() => {
        suppressClickRef.current = false;
        suppressTimerRef.current = null;
      }, 0);

      if (commit && nextValue !== value) {
        onValueChange(nextValue);
      } else {
        syncThumb();
      }
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    if (disabled || event.button !== 0) return;
    const root = rootRef.current;
    const activeButton = itemRefs.current[value];
    if (!root || !activeButton) return;

    const metrics = measureEnabledMetrics();
    if (metrics.length < 2) return;

    const first = metrics[0]!;
    const last = metrics[metrics.length - 1]!;
    const rootRect = root.getBoundingClientRect();
    const localX = event.clientX - rootRect.left - root.clientLeft;
    const pressedActive =
      localX >= activeButton.offsetLeft &&
      localX <= activeButton.offsetLeft + activeButton.offsetWidth;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      grabOffset: pressedActive ? localX - activeButton.offsetLeft : activeButton.offsetWidth / 2,
      dragging: false,
      metrics,
      minX: first.left,
      maxRight: last.left + last.width,
      targetValue: value
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    const session = dragRef.current;
    const root = rootRef.current;
    if (!session || !root || session.pointerId !== event.pointerId) return;

    if (!session.dragging) {
      if (Math.abs(event.clientX - session.startX) < DRAG_THRESHOLD_PX) return;
      session.dragging = true;
      root.dataset.dragging = 'true';
      setDragHover(session.targetValue);
      try {
        root.setPointerCapture?.(event.pointerId);
      } catch {
        // 测试或不支持环境下忽略
      }
    }

    applyDragPosition(event.clientX, session);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>): void => {
    const session = dragRef.current;
    if (!session || session.pointerId !== event.pointerId) return;
    endDrag(true);
  };

  const handlePointerCancel = (event: PointerEvent<HTMLDivElement>): void => {
    const session = dragRef.current;
    if (!session || session.pointerId !== event.pointerId) return;
    endDrag(false);
  };

  return (
    <div
      ref={rootRef}
      className={[styles.root, className].filter(Boolean).join(' ')}
      role="group"
      aria-label={label}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onLostPointerCapture={() => endDrag(false)}
    >
      <div ref={thumbLayerRef} className={styles.thumbLayer} aria-hidden="true">
        <div ref={thumbRef} className={styles.thumb} />
      </div>
      {options.map((option) => (
        <button
          key={option.value}
          ref={(node) => {
            itemRefs.current[option.value] = node;
          }}
          type="button"
          className={styles.item}
          aria-pressed={value === option.value}
          data-drag-hover={dragHover === option.value ? 'true' : undefined}
          disabled={disabled || option.disabled}
          title={option.title}
          onClick={() => {
            if (suppressClickRef.current) {
              suppressClickRef.current = false;
              return;
            }
            onValueChange(option.value);
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
