import { hasJpegVariant } from '@shared/downloads';
import { postHoverMeta } from '@shared/hover-meta';
import type { Post } from '@shared/models';
import { SITE_LABELS } from '@shared/sites';
import { formatFileSize } from '@shared/viewer';
import type { ReactElement } from 'react';

import styles from './DetailOverlay.module.css';
import { TagList } from './TagList';
import { Icon } from './ui/Icon';

const RATING_LABELS: Record<Post['rating'], string> = {
  safe: '安全',
  questionable: '可疑',
  explicit: '限制级'
};

function formatCompactTime(epochMs: number): string {
  const date = new Date(epochMs);
  if (Number.isNaN(date.getTime())) return '—';
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export interface DetailInfoPanelProps {
  expanded: boolean;
  post: Post;
  onTagSearch(name: string): void;
  /** 07 DR-069：标签关注入口，状态由详情面板统一维护 */
  onFollowTag?(name: string): void;
  followedTags?: ReadonlySet<string>;
  followPendingTag?: string | null;
  followError?: string | null;
}

/**
 * 紧凑悬浮信息卡片：高度随内容自适应，仅展示有值的元信息与优先排序后的标签。
 */
export function DetailInfoPanel({
  expanded,
  post,
  onTagSearch,
  onFollowTag,
  followedTags,
  followPendingTag = null,
  followError = null
}: DetailInfoPanelProps): ReactElement | null {
  if (!expanded) return null;

  const sourceText = post.source?.trim() ?? '';
  const sourceUrl = sourceText.match(/https?:\/\/[^\s（）]+/)?.[0] ?? null;
  const artist = postHoverMeta(post).artist;
  const uploader = post.uploader?.trim();
  const hasJpeg = hasJpegVariant(post);

  return (
    <aside className={styles.infoPanel} aria-label="图片信息">
      <div className={styles.panelMain}>
        <header className={styles.infoHeader}>
          <div className={styles.infoIdentity}>
            <span className={styles.siteBadge}>{SITE_LABELS[post.site]}</span>
            <span className={styles.postId}>#{post.id}</span>
          </div>
          <div className={styles.infoPills}>
            <span className={styles.scoreBadge} title="评分">
              ★ {post.score}
            </span>
            <span className={styles.ratingBadge} data-rating={post.rating}>
              {RATING_LABELS[post.rating]}
            </span>
          </div>
        </header>

        <dl className={styles.metaGrid}>
          <div className={styles.metaCell}>
            <dt>尺寸</dt>
            <dd>
              {post.width}×{post.height}
            </dd>
          </div>
          <div className={styles.metaCell}>
            <dt>大小</dt>
            <dd>
              {formatFileSize(post.fileSize)}
              {hasJpeg ? (
                <span className={styles.metaSub}>
                  {' '}
                  / JPG {formatFileSize(post.jpegFileSize ?? 0)}
                </span>
              ) : null}
            </dd>
          </div>
          {artist !== null && artist !== '' ? (
            <div className={styles.metaCell}>
              <dt>画师</dt>
              <dd title={artist}>{artist}</dd>
            </div>
          ) : null}
          {uploader !== undefined && uploader !== '' ? (
            <div className={styles.metaCell}>
              <dt>上传者</dt>
              <dd title={uploader}>{uploader}</dd>
            </div>
          ) : null}
          <div className={`${styles.metaCell} ${styles.metaCellWide}`}>
            <dt>时间</dt>
            <dd>{formatCompactTime(post.createdAt)}</dd>
          </div>
          {sourceText !== '' ? (
            <div className={`${styles.metaCell} ${styles.metaCellWide}`}>
              <dt>来源</dt>
              <dd className={styles.sourceValue} title={sourceText}>
                {sourceUrl !== null ? (
                  <a
                    className={styles.sourceLink}
                    href={sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    <span className={styles.sourceLinkText}>{sourceText}</span>
                    <Icon name="external" />
                  </a>
                ) : (
                  sourceText
                )}
              </dd>
            </div>
          ) : null}
        </dl>

        <section className={styles.tagSection} aria-label="标签">
          <div className={styles.tagHeader}>
            <h3 className={styles.infoHeading}>标签</h3>
            <span className={styles.tagCount}>{post.tags.length}</span>
          </div>
          {followError !== null ? (
            <p className={styles.panelError} role="alert">
              {followError}
            </p>
          ) : null}
          <TagList
            tags={post.tags}
            onTagSearch={onTagSearch}
            {...(onFollowTag !== undefined ? { onFollowTag } : {})}
            {...(followedTags !== undefined ? { followedTags } : {})}
            followPendingTag={followPendingTag}
          />
        </section>
      </div>
    </aside>
  );
}
