import { type ReactElement, type ReactNode, type RefObject, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import styles from './Controls.module.css';

export interface PopoverProps {
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement>;
  children: ReactNode;
  id?: string;
  role?: 'dialog' | 'listbox';
  labelledBy?: string;
  'aria-label'?: string;
  className?: string;
  initialFocus?: boolean;
}

const openPopovers: HTMLDivElement[] = [];

export function Popover({
  open,
  onClose,
  anchorRef,
  children,
  id,
  role = 'dialog',
  labelledBy,
  'aria-label': ariaLabel,
  className,
  initialFocus = true
}: PopoverProps): ReactElement | null {
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useLayoutEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    const panel = popoverRef.current;
    const anchor = anchorRef.current;
    if (!open || !panel || !anchor) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : anchor;
    let outsidePointer = false;
    let focusLeft = false;
    let disposed = false;
    let escapePressed = false;
    openPopovers.push(panel);

    const reposition = () => {
      const viewport = window.visualViewport;
      const leftEdge = (viewport?.offsetLeft ?? 0) + 8;
      const topEdge = (viewport?.offsetTop ?? 0) + 8;
      const width = Math.max(0, (viewport?.width ?? window.innerWidth) - 16);
      const height = Math.max(0, (viewport?.height ?? window.innerHeight) - 16);
      const rect = anchor.getBoundingClientRect();
      // 上下可用空间取较大者，弹层高度按可用空间与视口比例自适应（不写死像素）
      const belowSpace = Math.max(0, topEdge + height - (rect.bottom + 6));
      const aboveSpace = Math.max(0, rect.top - 6 - topEdge);
      panel.style.maxWidth = `${width}px`;
      // 宽度由选项内容自适应，不再强制固定最小宽度
      panel.style.minWidth = '0px';
      const natural = panel.scrollHeight;
      const placeBelow = natural <= belowSpace || belowSpace >= aboveSpace;
      const sideSpace = placeBelow ? belowSpace : aboveSpace;
      let maxHeight = Math.min(sideSpace, height * 0.4);
      const option = panel.querySelector<HTMLElement>('[role="option"]');
      const rowHeight = option ? option.getBoundingClientRect().height : 0;
      if (rowHeight > 0) {
        // 高度取完整选项行的整数倍，保证滚动时上下边界选项都完整显示
        const style = getComputedStyle(panel);
        const inset =
          (parseFloat(style.paddingTop) || 0) +
          (parseFloat(style.paddingBottom) || 0) +
          (parseFloat(style.borderTopWidth) || 0) +
          (parseFloat(style.borderBottomWidth) || 0);
        if (maxHeight >= inset + rowHeight) {
          const rows = Math.floor((maxHeight - inset) / rowHeight);
          maxHeight = inset + rows * rowHeight;
        }
      }
      panel.style.maxHeight = `${maxHeight}px`;
      const bounds = panel.getBoundingClientRect();
      const top = placeBelow ? rect.bottom + 6 : rect.top - bounds.height - 6;
      panel.style.left = `${Math.max(leftEdge, Math.min(rect.left, leftEdge + width - bounds.width))}px`;
      panel.style.top = `${Math.max(topEdge, Math.min(top, topEdge + height - bounds.height))}px`;
    };
    const isTopmost = () => openPopovers[openPopovers.length - 1] === panel;
    const onPointerDown = (event: PointerEvent) => {
      if (!isTopmost()) return;
      const path = event.composedPath();
      if (!path.includes(panel) && !path.includes(anchor)) {
        outsidePointer = true;
        closeRef.current();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !isTopmost()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      escapePressed = true;
      closeRef.current();
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!isTopmost()) return;
      const path = event.composedPath();
      if (path.includes(panel) || path.includes(anchor)) return;
      focusLeft = true;
      closeRef.current();
    };
    const onFocusOut = (event: FocusEvent) => {
      // 焦点在浮层内部元素间移动时，relatedTarget 才是新焦点；
      // 此时 document.activeElement 可能短暂为 body（失焦与聚焦之间），不能据此判为离开
      const related = event.relatedTarget;
      if (related instanceof Node && (panel.contains(related) || anchor.contains(related))) return;
      queueMicrotask(() => {
        if (disposed || !isTopmost() || outsidePointer || focusLeft) return;
        const target = document.activeElement;
        if (target && (panel.contains(target) || anchor.contains(target))) return;
        focusLeft = true;
        closeRef.current();
      });
    };

    reposition();
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('focusout', onFocusOut, true);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    window.visualViewport?.addEventListener('resize', reposition);
    window.visualViewport?.addEventListener('scroll', reposition);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(reposition);
    observer?.observe(anchor);
    observer?.observe(panel);

    if (initialFocus) {
      const target = panel.querySelector<HTMLElement>(
        '[autofocus]:not(:disabled), button:not(:disabled), a[href], input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"]):not(:disabled)'
      );
      (target ?? panel).focus({ preventScroll: true });
    }

    return () => {
      disposed = true;
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('focusout', onFocusOut, true);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
      window.visualViewport?.removeEventListener('resize', reposition);
      window.visualViewport?.removeEventListener('scroll', reposition);
      observer?.disconnect();
      const index = openPopovers.indexOf(panel);
      if (index >= 0) openPopovers.splice(index, 1);
      if (
        !outsidePointer &&
        !focusLeft &&
        (escapePressed || panel.contains(document.activeElement))
      ) {
        const target = previousFocus.isConnected ? previousFocus : anchor;
        if (target.isConnected) target.focus({ preventScroll: true });
      }
    };
  }, [anchorRef, initialFocus, open]);

  if (!open) return null;

  return createPortal(
    <div
      ref={popoverRef}
      id={id}
      role={role}
      aria-labelledby={labelledBy}
      aria-label={ariaLabel}
      tabIndex={-1}
      className={[styles.popover, className].filter(Boolean).join(' ')}
    >
      {children}
    </div>,
    document.body
  );
}
