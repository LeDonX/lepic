import type { Post } from '@shared/models';
import type { ReactElement } from 'react';
import { useEffect, useRef } from 'react';

import styles from './DetailOverlay.module.css';

/** 渲染当前图片前后窗口内的缩略图，兼顾滚轮浏览范围与 DOM 轻量 */
const QUEUE_RADIUS = 40;

export interface DetailQueueProps {
  posts: readonly Post[];
  index: number;
  visible: boolean;
  /** 开合动画期间延迟挂载缩略图节点，避免争抢首帧 */
  active?: boolean;
  /** 可选：覆盖队列缩略图 URL（下载页直接读本地缩略图） */
  getPreviewUrl?(post: Post): string | null;
  onSelect(index: number): void;
}

/**
 * 悬浮胶片队列：
 * - 当前项自动居中并高亮指示条；
 * - 支持非被动原生鼠标滚轮顺滑横向滚动（兼容触控板横向滑动与鼠标纵向滚轮）。
 */
export function DetailQueue({
  posts,
  index,
  visible,
  active = true,
  getPreviewUrl,
  onSelect
}: DetailQueueProps): ReactElement | null {
  const listRef = useRef<HTMLDivElement | null>(null);
  const firstCenterRef = useRef(true);
  const targetScrollRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const cancelWheelAnim = (): void => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => {
    const container = listRef.current;
    if (container === null) return;
    const active = container.querySelector<HTMLElement>('[data-current="true"]');
    if (active === null) return;

    cancelWheelAnim();
    const targetLeft = active.offsetLeft + active.offsetWidth / 2 - container.clientWidth / 2;
    const clampedLeft = Math.max(
      0,
      Math.min(targetLeft, container.scrollWidth - container.clientWidth)
    );
    targetScrollRef.current = clampedLeft;

    if (firstCenterRef.current || !visible) {
      container.scrollLeft = clampedLeft;
      firstCenterRef.current = false;
    } else if (typeof container.scrollTo === 'function') {
      container.scrollTo({ left: clampedLeft, behavior: 'smooth' });
    } else {
      container.scrollLeft = clampedLeft;
    }
  }, [index, posts.length, visible]);

  useEffect(() => {
    const container = listRef.current;
    if (container === null) return;

    const stepScroll = (): void => {
      const diff = targetScrollRef.current - container.scrollLeft;
      if (Math.abs(diff) < 0.6) {
        container.scrollLeft = targetScrollRef.current;
        rafRef.current = null;
        return;
      }
      container.scrollLeft += diff * 0.28;
      rafRef.current = window.requestAnimationFrame(stepScroll);
    };

    const handleWheel = (event: WheelEvent): void => {
      if (!visible) return;
      const maxScroll = container.scrollWidth - container.clientWidth;
      if (maxScroll <= 0) return;

      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (delta === 0) return;

      event.preventDefault();
      event.stopPropagation();

      if (rafRef.current === null) {
        targetScrollRef.current = container.scrollLeft;
      }
      targetScrollRef.current = Math.max(
        0,
        Math.min(maxScroll, targetScrollRef.current + delta * 1.2)
      );

      const reduced =
        document.documentElement.dataset['motion'] === 'reduced' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        container.scrollLeft = targetScrollRef.current;
        return;
      }
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(stepScroll);
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
      cancelWheelAnim();
    };
  }, [visible]);

  if (posts.length === 0 || (!active && !visible)) return null;

  const start = Math.max(0, index - QUEUE_RADIUS);
  const end = Math.min(posts.length, start + QUEUE_RADIUS * 2 + 1);

  return (
    <div className={styles.queue} aria-hidden={!visible}>
      <div ref={listRef} className={styles.queueTrack} role="listbox" aria-label="图片队列">
        {posts.slice(start, end).map((post, offset) => {
          const target = start + offset;
          const current = target === index;
          const thumbUrl =
            getPreviewUrl !== undefined
              ? getPreviewUrl(post)
              : post.previewUrl === ''
                ? null
                : post.previewUrl;
          return (
            <button
              key={`${post.site}-${post.id}`}
              type="button"
              role="option"
              tabIndex={visible ? 0 : -1}
              aria-selected={current}
              aria-label={`第 ${target + 1} 张`}
              className={styles.queueItem}
              data-current={current ? 'true' : undefined}
              onClick={() => {
                if (!current) onSelect(target);
              }}
            >
              <span className={styles.queueThumb}>
                {thumbUrl === null ? null : (
                  <img
                    src={thumbUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
