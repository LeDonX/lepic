import type { Post } from '@shared/models';
import type { ReactElement } from 'react';

import styles from './DetailOverlay.module.css';

/** 02 §5.0：队列只渲染当前图片附近的缩略图，避免长列表一次挂载 */
const QUEUE_RADIUS = 4;

export interface DetailQueueProps {
  posts: readonly Post[];
  index: number;
  onSelect(index: number): void;
}

/** 02 §5.0：底部图片队列，随详情控件一起自动隐藏 */
export function DetailQueue({ posts, index, onSelect }: DetailQueueProps): ReactElement | null {
  if (posts.length === 0) return null;

  const start = Math.max(0, index - QUEUE_RADIUS);
  const end = Math.min(posts.length, start + QUEUE_RADIUS * 2 + 1);

  return (
    <div className={styles.queue} role="listbox" aria-label="图片队列">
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
