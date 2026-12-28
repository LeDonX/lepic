import type { Post } from '@shared/models';
import type { MouseEvent, ReactElement } from 'react';
import { useState } from 'react';

import { BadgeStack } from './BadgeStack';
import { FavoriteButton, type ToggleFavorite } from './FavoriteButton';
import { HoverMeta } from './HoverMeta';
import { Icon } from './ui/Icon';

export interface PostCardProps {
  post: Post;
  priority?: boolean;
  /** 02 §6.2：已看只降低缩略图透明度与饱和度，不改卡片尺寸 */
  viewed: boolean;
  /** 02 §6.2 / T-21：★ 角标数据源，与已看状态独立 */
  favorited?: boolean;
  /** 02 §8 / DR-069：关注动态的未读红点 */
  unread?: boolean;
  /** 02 §7.1 / T-27：多选态由页面维护，卡片只展示与上报 */
  selected?: boolean;
  /** 提供时在卡片左上角显示收藏切换按钮；点击不会打开查看器 */
  onToggleFavorite?: ToggleFavorite;
  /** 多选模式下显示勾选框；`shiftKey` 供页面做连选（DR-039：仅在 hover/focus 时可见） */
  onToggleSelect?(post: Post, shiftKey: boolean): void;
  /** 提供时右键打开卡片菜单（DR-046），坐标用于定位） */
  onContextMenu?(x: number, y: number): void;
  /** T-41：瀑布流由外层给定宽高，图片铺满整卡；尺寸/画师信息改为 hover 浮层（T-42） */
  fill?: boolean;
  onOpen(post: Post, source: HTMLButtonElement): void;
}

/**
 * 02 §2.2 / DR-098：卡片为纯图片，不含网络/DB 逻辑与常显信息条，尺寸/画师由 hover 浮层展示。
 * 根节点为容器，打开按钮与收藏/多选按钮平级，避免按钮嵌套（T-21 / T-27）。
 */
export function PostCard({
  post,
  priority = false,
  viewed,
  favorited = false,
  unread = false,
  selected = false,
  onToggleFavorite,
  onToggleSelect,
  onContextMenu,
  fill = false,
  onOpen
}: PostCardProps): ReactElement {
  const [imageLoaded, setImageLoaded] = useState(false);
  const firstTag = post.tags[0]?.name ?? 'post';
  // DR-048 / DR-049：多选态只负责勾选，收藏按钮不渲染，卡片也不响应 hover/focus 揭示
  const selectMode = onToggleSelect !== undefined;
  const cardClassName = [
    'post-card',
    fill ? 'post-card--fill' : '',
    viewed ? 'post-card--viewed' : '',
    selected ? 'post-card--selected' : '',
    unread ? 'post-card--unread' : '',
    selectMode ? 'post-card--select-mode' : ''
  ]
    .filter((name) => name !== '')
    .join(' ');

  const handleToggleSelect = (event: MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation();
    onToggleSelect?.(post, event.shiftKey);
  };

  const handleContextMenu = (event: MouseEvent<HTMLDivElement>): void => {
    if (onContextMenu === undefined) return;
    event.preventDefault();
    onContextMenu(event.clientX, event.clientY);
  };

  return (
    <div
      className={cardClassName}
      data-viewed={viewed ? 'true' : undefined}
      data-unread={unread ? 'true' : undefined}
      data-selected={selected ? 'true' : undefined}
      onContextMenu={handleContextMenu}
    >
      <button
        type="button"
        className="post-card__open"
        aria-label={
          onToggleSelect === undefined
            ? `查看 ${firstTag} #${post.id}${viewed ? '（已看过）' : ''}`
            : `${selected ? '取消选择' : '选择'} ${firstTag} #${post.id}`
        }
        onClick={(event) => {
          // DR-047：多选期间点击卡片即切换选中，不再打开查看器
          if (onToggleSelect !== undefined) {
            onToggleSelect(post, event.shiftKey);
            return;
          }
          onOpen(post, event.currentTarget);
        }}
      >
        <div className="post-card__image" data-loaded={imageLoaded ? 'true' : undefined}>
          <img
            alt={`${firstTag} #${post.id}`}
            loading={priority ? 'eager' : 'lazy'}
            {...(priority ? { fetchpriority: 'high' } : {})}
            decoding="async"
            referrerPolicy="no-referrer"
            src={post.previewUrl}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageLoaded(true)}
          />
          <HoverMeta post={post} />
        </div>
      </button>

      {unread ? <span className="post-card__unread" aria-label="未读" title="未读" /> : null}

      {/* 已看只用降低亮度表达，不再渲染 ✓ 角标（DR-045）；收藏由左上角 ☆/★ 承担 */}
      <BadgeStack
        className="post-card__badges"
        favorited={onToggleFavorite === undefined ? favorited : false}
      />

      {onToggleFavorite !== undefined && !selectMode ? (
        <FavoriteButton
          size="sm"
          variant="ghost"
          className="post-card__favorite"
          post={post}
          favorited={favorited}
          includePostId
          onToggleFavorite={onToggleFavorite}
        />
      ) : null}

      {onToggleSelect !== undefined ? (
        <button
          type="button"
          className="post-card__select"
          data-selected={selected ? 'true' : undefined}
          aria-pressed={selected}
          aria-label={selected ? `取消选择 #${post.id}` : `选择 #${post.id}`}
          title={selected ? '取消选择' : '选择（Shift 连选）'}
          onClick={handleToggleSelect}
        >
          {selected ? <Icon name="check" /> : null}
        </button>
      ) : null}
    </div>
  );
}
