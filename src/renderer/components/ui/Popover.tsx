import { useLayoutEffect, useRef, type ReactElement, type ReactNode, type RefObject } from 'react';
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

    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : anchor;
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
      panel.style.maxWidth = `${width}px`;
      panel.style.maxHeight = `${height}px`;
      panel.style.minWidth = `${Math.min(rect.width, width)}px`;
      const bounds = panel.getBoundingClientRect();
      const below = topEdge + height - rect.bottom - 6;
      const above = rect.top - topEdge - 6;
      const top = bounds.height <= below || below >= above
        ? rect.bottom + 6
        : rect.top - bounds.height - 6;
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
    const onFocusOut = () => {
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
      if (!outsidePointer && !focusLeft && (escapePressed || panel.contains(document.activeElement))) {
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
