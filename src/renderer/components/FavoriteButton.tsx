import type { Post } from '@shared/models';
import type { CSSProperties, MouseEvent, ReactElement } from 'react';
import { useRef, useState } from 'react';

import styles from './FavoriteButton.module.css';
import { type ButtonProps, IconButton } from './ui/Button';

/** true 表示收藏成功，false 表示取消收藏或操作失败。 */
export type ToggleFavorite = (post: Post) => Promise<boolean>;

interface FavoriteButtonProps extends Pick<ButtonProps, 'className' | 'size' | 'variant'> {
  post: Post;
  favorited: boolean;
  includePostId?: boolean;
  onToggleFavorite: ToggleFavorite;
}

const BURST_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

export function FavoriteButton({
  post,
  favorited,
  includePostId,
  onToggleFavorite,
  className,
  size,
  variant
}: FavoriteButtonProps): ReactElement {
  const pending = useRef(false);
  const [starPop, setStarPop] = useState(false);
  const label = favorited ? '取消收藏' : '收藏';

  const handleClick = async (event: MouseEvent<HTMLButtonElement>): Promise<void> => {
    event.stopPropagation();
    if (pending.current) return;
    const button = event.currentTarget;
    pending.current = true;
    setStarPop(false);
    try {
      const saved = await onToggleFavorite(post);
      if (saved && button.isConnected) setStarPop(true);
    } finally {
      pending.current = false;
    }
  };

  return (
    <IconButton
      className={[styles.button, className].filter(Boolean).join(' ')}
      size={size}
      variant={variant}
      data-favorited={favorited ? 'true' : undefined}
      aria-pressed={favorited}
      aria-label={includePostId ? `${label} #${post.id}` : label}
      title={label}
      onClick={(event) => void handleClick(event)}
    >
      {starPop && (
        <span className={styles.burst} aria-hidden="true">
          {BURST_ANGLES.map((angle) => (
            <span
              key={angle}
              className={styles.spark}
              style={{ '--burst-angle': `${angle}deg` } as CSSProperties}
            />
          ))}
        </span>
      )}
      <span
        className={styles.star}
        data-pop={starPop ? 'true' : undefined}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setStarPop(false);
        }}
      >
        <svg
          className={styles.heartSvg}
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path
            d="M4.2 1.8l.45 1.15 1.15.45-1.15.45L4.2 5l-.45-1.15-1.15-.45 1.15-.45Z"
            className={`${styles.heartSpark} ${styles.sparkA}`}
          />
          <circle cx="19.8" cy="4.2" r="1.15" className={`${styles.heartSpark} ${styles.sparkB}`} />
          <circle
            cx="20.1"
            cy="14.8"
            r="0.95"
            className={`${styles.heartSpark} ${styles.sparkC}`}
          />
          <g className={styles.heartGroup}>
            <path
              d="M12 20.4s-7.4-4.65-9.15-9.05C1.75 8.5 3.15 4.5 6.8 3.9c2.1-.35 4.05.6 5.2 2.15 1.15-1.55 3.1-2.5 5.2-2.15 3.65.6 5.05 4.6 3.95 7.45C19.4 15.75 12 20.4 12 20.4Z"
              className={styles.heartMain}
            />
            <path d="M6.4 7.7c.42-1.1 1.28-1.78 2.25-1.92" className={styles.heartGloss} />
          </g>
        </svg>
      </span>
    </IconButton>
  );
}
