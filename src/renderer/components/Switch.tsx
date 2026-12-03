import type { ChangeEvent, MouseEvent, PointerEvent, ReactElement } from 'react';
import { useRef, useState } from 'react';

import styles from './Switch.module.css';

export interface SwitchProps {
  checked: boolean;
  label: string;
  disabled?: boolean;
  draggable?: boolean;
  onChange(checked: boolean): void;
}

/** 02 §14.1 通用 `Switch`：原生 checkbox + 自绘轨道，保证键盘与读屏可用 */
export function Switch({ checked, label, disabled, draggable, onChange }: SwitchProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ pointerId: number; startX: number; start: number; travel: number } | null>(
    null
  );
  const suppressClick = useRef(false);
  const [dragPosition, setDragPosition] = useState<number | null>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onChange(event.target.checked);
  };

  const startDrag = (event: PointerEvent<HTMLSpanElement>): void => {
    const thumb = thumbRef.current;
    if (!draggable || disabled || !event.isPrimary || event.button !== 0 || thumb === null) return;
    const travel = event.currentTarget.clientWidth - thumb.offsetWidth - 2 * thumb.offsetLeft;
    suppressClick.current = false;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      start: checked ? travel : 0,
      travel
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: PointerEvent<HTMLSpanElement>): void => {
    const gesture = drag.current;
    if (gesture?.pointerId !== event.pointerId) return;
    const delta = event.clientX - gesture.startX;
    if (!suppressClick.current && Math.abs(delta) < 3) return;
    suppressClick.current = true;
    setDragPosition(Math.max(0, Math.min(gesture.travel, gesture.start + delta)));
  };

  const clearDrag = (event: PointerEvent<HTMLSpanElement>): void => {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragPosition(null);
  };

  const endDrag = (event: PointerEvent<HTMLSpanElement>): void => {
    const gesture = drag.current;
    if (gesture?.pointerId !== event.pointerId) return;
    clearDrag(event);
    if (!suppressClick.current || disabled) return;
    const next = gesture.start + event.clientX - gesture.startX >= gesture.travel / 2;
    inputRef.current?.focus({ preventScroll: true });
    if (next !== checked) onChange(next);
  };

  const handleTrackClick = (event: MouseEvent<HTMLSpanElement>): void => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
  };

  return (
    <label
      className={styles.root}
      data-checked={checked}
      data-disabled={disabled ? 'true' : undefined}
    >
      <input
        ref={inputRef}
        type="checkbox"
        className={styles.input}
        checked={checked}
        disabled={disabled}
        onChange={handleChange}
      />
      <span
        className={styles.track}
        aria-hidden="true"
        data-draggable={draggable || undefined}
        data-dragging={dragPosition !== null || undefined}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={clearDrag}
        onLostPointerCapture={clearDrag}
        onClick={handleTrackClick}
      >
        <span
          ref={thumbRef}
          className={styles.thumb}
          style={dragPosition === null ? undefined : { transform: `translateX(${dragPosition}px)` }}
        />
      </span>
      <span className={styles.label}>{label}</span>
    </label>
  );
}
