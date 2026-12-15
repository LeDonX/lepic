import type { Post } from '@shared/models';
import type { ReactElement, WheelEvent } from 'react';
import { useEffect, useRef } from 'react';

import styles from './DetailOverlay.module.css';

/** 只渲染当前图片前后一定窗口内的缩略图，兼顾快速浏览与内存开销 */
const QUEUE_RADIUS = 12;

export interface DetailQueueProps {
  posts: readonly Post[];
  index: number;
  onSelect(index: number): void;
}

/** 底部胶片队列：当前项自动居中，支持鼠标滚轮横向浏览 */
export function DetailQueue({ posts, index, onSelect }: DetailQueueProps): ReactElement | null {
  const listRef = useRef<HTMLDivElement | null>(null);
  const firstCenterRef = useRef(true);

  useEffect(() => {
    const container = listRef.current;
    if (container === null) return;
    const active = container.querySelector<HTMLElement>('[data-current="true"]');
    if (active === null) return;

    const targetLeft = active.offsetLeft + active.offsetWidth / 2 - container.clientWidth / 2;
    const clampedLeft = Math.max(
      0,
      Math.min(targetLeft, container.scrollWidth - container.clientWidth)
    );
    if (firstCenterRef.current) {
      container.scrollLeft = clampedLeft;
      firstCenterRef.current = false;
    } else if (typeof container.scrollTo === 'function') {
      container.scrollTo({ left: clampedLeft, behavior: 'smooth' });
    } else {
      container.scrollLeft = clampedLeft;
    }
  }, [index, posts.length]);

  if (posts.length === 0) return null;

  const start = Math.max(0, index - QUEUE_RADIUS);
  const end = Math.min(posts.length, start + QUEUE_RADIUS * 2 + 1);

  const handleWheel = (event: WheelEvent<HTMLDivElement>): void => {
    event.stopPropagation();
    const container = listRef.current;
    if (container === null) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (delta !== 0) {
      container.scrollLeft += delta;
    }
  };

  return (
    <div
      ref={listRef}
      className={styles.queue}
      role="listbox"
      aria-label="图片队列"
      onWheel={handleWheel}
    >
      {posts.slice(start, end).map((post, offset) => {
        const target = start + offset;
        const current = target === index;
        return (
          <button
            key={`${post.site}-${post.id}`}
            type="button"
            role="option"
            aria-selected={current}
            aria-label={`第 ${target + 1} 张`}
            className={styles.queueItem}
            data-current={current ? 'true' : undefined}
            onClick={() => {
              if (!current) onSelect(target);
            }}
          >
            {post.previewUrl === '' ? null : (
              <img
                src={post.previewUrl}
                alt=""
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
