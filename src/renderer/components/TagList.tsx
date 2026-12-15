import type { PostTag, TagType } from '@shared/models';
import { isTagType } from '@shared/models';
import type { ReactElement } from 'react';

import styles from './DetailOverlay.module.css';

const TAG_TYPE_LABELS: Record<TagType, string> = {
  general: '常规',
  artist: '画师',
  copyright: '作品',
  character: '角色'
};

const TAG_TYPE_ORDER: Record<TagType, number> = {
  artist: 0,
  character: 1,
  copyright: 2,
  general: 3
};

export interface TagListProps {
  tags: readonly PostTag[];
  onTagSearch(name: string): void;
  /** 07 DR-069：提供时在每个标签旁显示「＋」关注入口 */
  onFollowTag?(name: string): void;
  followedTags?: ReadonlySet<string>;
  followPendingTag?: string | null;
}

/** 02 §5.2：按画师/角色/作品/常规优先序展示标签，点击即搜；关注入口与搜索按钮平级 */
export function TagList({
  tags,
  onTagSearch,
  onFollowTag,
  followedTags,
  followPendingTag = null
}: TagListProps): ReactElement {
  if (tags.length === 0) {
    return <p className={styles.emptyValue}>无标签</p>;
  }

  const orderedTags = [...tags].sort((a, b) => {
    const typeA = isTagType(a.type) ? a.type : 'general';
    const typeB = isTagType(b.type) ? b.type : 'general';
    return TAG_TYPE_ORDER[typeA] - TAG_TYPE_ORDER[typeB];
  });

  return (
    <ul className={styles.tagList}>
      {orderedTags.map((tag) => {
        const type = isTagType(tag.type) ? tag.type : 'general';
        const label = TAG_TYPE_LABELS[type];
        const followed = followedTags?.has(tag.name.toLowerCase()) === true;
        const pending = followPendingTag === tag.name;
        return (
          <li key={tag.name} className={styles.tagRow}>
            <button
              type="button"
              className={styles.tagItem}
              data-type={type}
              title={`搜索标签 ${tag.name}（${label}）`}
              onClick={() => onTagSearch(tag.name)}
            >
              <span className={styles.tagDot} aria-hidden="true" />
              <span className={styles.tagName}>{tag.name}</span>
            </button>
            {onFollowTag !== undefined ? (
              <button
                type="button"
                className={styles.tagFollow}
                data-followed={followed ? 'true' : undefined}
                disabled={followed || pending}
                aria-label={followed ? `已关注 ${tag.name}` : `关注 ${tag.name}`}
                title={followed ? '已关注' : `关注标签 ${tag.name}`}
                onClick={() => onFollowTag(tag.name)}
              >
                {followed ? '✓' : pending ? '…' : '+'}
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
