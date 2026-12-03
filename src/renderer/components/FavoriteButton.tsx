import type { Post } from '@shared/models';
import type { MouseEvent, ReactElement } from 'react';
import { useRef, useState } from 'react';

import styles from './FavoriteButton.module.css';
import { type ButtonProps, IconButton } from './ui/Button';
import { Icon } from './ui/Icon';

/** true 表示收藏成功，false 表示取消收藏或操作失败。 */
export type ToggleFavorite = (post: Post) => Promise<boolean>;

interface FavoriteButtonProps extends Pick<ButtonProps, 'className' | 'size' | 'variant'> {
  post: Post;
  favorited: boolean;
  includePostId?: boolean;
  onToggleFavorite: ToggleFavorite;
}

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
      className={className}
      size={size}
      variant={variant}
      data-favorited={favorited ? 'true' : undefined}
      aria-pressed={favorited}
      aria-label={includePostId ? `${label} #${post.id}` : label}
      title={label}
      onClick={(event) => void handleClick(event)}
    >
      <span
        className={styles.star}
        data-pop={starPop ? 'true' : undefined}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setStarPop(false);
        }}
      >
        <Icon name="star" filled={favorited} />
      </span>
    </IconButton>
  );
}
