import type { PostTag, TagType } from '@shared/models';
import { isTagType } from '@shared/models';
import type { ReactElement } from 'react';

import styles from './DetailOverlay.module.css';

export const TAG_TYPE_LABELS: Record<TagType, string> = {
  general: '常规',
  artist: '画师',
  copyright: '作品',
  character: '角色'
};

const FEATURED_TYPES: readonly TagType[] = ['artist', 'character', 'copyright'];

export interface TagListProps {
  tags: readonly PostTag[];
  onTagSearch?(name: string, type?: TagType): void;
}

/**
 * 重点分层标签列表：
 * - 画师 / 角色 / 作品作为重点标签置顶分组展示，带语义色底便于一眼扫读；
 * - 常规标签收归下方轻量化区域，点击即搜索。
 */
export function TagList({ tags, onTagSearch }: TagListProps): ReactElement {
  if (tags.length === 0) {
    return <p className={styles.emptyValue}>无标签</p>;
  }

  const buckets: Record<TagType, PostTag[]> = {
    artist: [],
    character: [],
    copyright: [],
    general: []
  };

  for (const tag of tags) {
    const type = isTagType(tag.type) ? tag.type : 'general';
    buckets[type].push(tag);
  }

  const featuredGroups = FEATURED_TYPES.filter((type) => buckets[type].length > 0);
  const generalTags = buckets.general;

  const renderTagPill = (tag: PostTag, type: TagType): ReactElement => {
    const label = TAG_TYPE_LABELS[type];
    if (onTagSearch === undefined) {
      return (
        <li key={`${type}:${tag.name}`} className={styles.tagRow} data-type={type}>
          <span className={styles.tagItem} title={`${tag.name}（${label}）`}>
            <span className={styles.tagName}>{tag.name}</span>
          </span>
        </li>
      );
    }
    return (
      <li key={`${type}:${tag.name}`} className={styles.tagRow} data-type={type}>
        <button
          type="button"
          className={styles.tagItem}
          title={`搜索标签 ${tag.name}（${label}）`}
          onClick={() => onTagSearch(tag.name, type)}
        >
          <span className={styles.tagName}>{tag.name}</span>
        </button>
      </li>
    );
  };

  return (
    <div className={styles.tagGroups}>
      {featuredGroups.length > 0 ? (
        <div className={styles.featuredTagGroups}>
          {featuredGroups.map((type) => (
            <div key={type} className={styles.tagGroupRow}>
              <span className={styles.tagGroupLabel} data-type={type}>
                {TAG_TYPE_LABELS[type]}
              </span>
              <ul className={styles.tagList}>
                {buckets[type].map((tag) => renderTagPill(tag, type))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}

      {generalTags.length > 0 ? (
        <ul className={styles.tagList}>
          {generalTags.map((tag) => renderTagPill(tag, 'general'))}
        </ul>
      ) : null}
    </div>
  );
}
