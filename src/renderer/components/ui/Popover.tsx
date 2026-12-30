import { syncScrollEdgeFade } from '@renderer/hooks/useEdgeFade';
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
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useLayoutEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    const panel = popoverRef.current;
    const scroller = scrollRef.current;
    const anchor = anchorRef.current;
    if (!open || !panel || !scroller || !anchor) return;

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
      // 上下可用空间取较大者，弹层高度按可用空间与视口比例自适应
      const belowSpace = Math.max(0, topEdge + height - (rect.bottom + 6));
      const aboveSpace = Math.max(0, rect.top - 6 - topEdge);
      panel.style.maxWidth = `${Math.min(420, width)}px`;
      // 至少与触发按钮同宽，内容更长时按内容自然撑开
      panel.style.minWidth = `${Math.ceil(rect.width)}px`;
      const panelBorderStyle = getComputedStyle(panel);
      const borderInset =
        (parseFloat(panelBorderStyle.borderTopWidth) || 0) +
        (parseFloat(panelBorderStyle.borderBottomWidth) || 0);
      const natural = scroller.scrollHeight + borderInset;
      const placeBelow = natural <= belowSpace || belowSpace >= aboveSpace;
      const sideSpace = placeBelow ? belowSpace : aboveSpace;
      let maxHeight = Math.min(sideSpace, height * 0.42);
      const option = scroller.querySelector<HTMLElement>('[role="option"]');
      const rowHeight = option ? option.offsetHeight : 0;
      if (rowHeight > 0) {
        const style = getComputedStyle(scroller);
        const inset =
          (parseFloat(style.paddingTop) || 0) +
          (parseFloat(style.paddingBottom) || 0) +
          borderInset;
        const gap = parseFloat(style.rowGap || style.gap) || 0;
        const step = rowHeight + gap;
        if (maxHeight >= inset + rowHeight) {
          const rows = Math.floor((maxHeight - inset + gap) / step);
          maxHeight = inset + rows * rowHeight + Math.max(0, rows - 1) * gap;
        }
      }
      panel.style.maxHeight = `${maxHeight}px`;
      // 使用不受动画 transform 影响的布局尺寸计算定位，避免弹出或滚动时位置偏移
      const panelWidth = panel.offsetWidth;
      const panelHeight = panel.offsetHeight;
      const top = placeBelow ? rect.bottom + 6 : rect.top - panelHeight - 6;
      const left = Math.max(leftEdge, Math.min(rect.left, leftEdge + width - panelWidth));
      panel.style.left = `${left}px`;
      panel.style.top = `${Math.max(topEdge, Math.min(top, topEdge + height - panelHeight))}px`;
      syncScrollEdgeFade(scroller);
    };
    const onInnerScroll = () => {
      syncScrollEdgeFade(scroller);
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
    const onScroll = (event: Event) => {
      // 仅当触发按钮所在滚动容器移动时重算位置；浮层自身或无关内容区滚动不改位置
      const target = event.target;
      if (target instanceof Node && target !== document && !target.contains(anchor)) return;
      reposition();
    };

    reposition();
    scroller.addEventListener('scroll', onInnerScroll, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('focusout', onFocusOut, true);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', onScroll, true);
    window.visualViewport?.addEventListener('resize', reposition);
    window.visualViewport?.addEventListener('scroll', reposition);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(reposition);
    observer?.observe(anchor);

    if (initialFocus) {
      const target = panel.querySelector<HTMLElement>(
        '[autofocus]:not(:disabled), button:not(:disabled), a[href], input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"]):not(:disabled)'
      );
      (target ?? panel).focus({ preventScroll: true });
    }

    return () => {
      disposed = true;
      scroller.removeEventListener('scroll', onInnerScroll);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('focusout', onFocusOut, true);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', onScroll, true);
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
    <div ref={popoverRef} className={styles.popover}>
      <div
        ref={scrollRef}
        id={id}
        role={role}
        aria-labelledby={labelledBy}
        aria-label={ariaLabel}
        tabIndex={-1}
        data-scrollbar="popover"
        className={[styles.popoverScroll, className].filter(Boolean).join(' ')}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
