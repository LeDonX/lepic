import type { Post, TagType } from '@shared/models';
import { SITE_LABELS } from '@shared/sites';
import { formatFileSize } from '@shared/viewer';
import type { ReactElement, Ref } from 'react';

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

function extractFormatLabel(url: string): string | null {
  const match = /\.(png|jpe?g|webp|gif|avif|bmp)(?:$|[?#])/i.exec(url.trim());
  if (match?.[1] === undefined) return null;
  const ext = match[1].toUpperCase();
  return ext === 'JPEG' ? 'JPG' : ext;
}

export interface DetailInfoPanelProps {
  expanded: boolean;
  post: Post;
  panelRef?: Ref<HTMLElement>;
  onTagSearch?(name: string, type?: TagType): void;
}

/**
 * 重点分层的信息检查卡：
 * 1) 顶部轻量化站点/ID + 评分/分级；
 * 2) 对称 Bento 规格卡突出「分辨率」与「原图大小」及格式徽标；
 * 3) 中部按画师/角色/作品/常规分组展示标签；
 * 4) 底部弱化收尾次要来源与时间。
 */
export function DetailInfoPanel({
  expanded,
  post,
  panelRef,
  onTagSearch
}: DetailInfoPanelProps): ReactElement | null {
  if (!expanded) return null;

  const sourceText = post.source?.trim() ?? '';
  const sourceUrl = sourceText.match(/https?:\/\/[^\s（）]+/)?.[0] ?? null;
  const uploader = post.uploader?.trim() ?? '';
  const originalFormat = extractFormatLabel(post.fileUrl);
  const resolutionText =
    post.width > 0 && post.height > 0 ? `${post.width} × ${post.height}` : '未知';
  const originalSizeText = post.fileSize > 0 ? formatFileSize(post.fileSize) : '未知';

  return (
    <aside ref={panelRef} className={styles.infoPanel} aria-label="图片信息">
      <div className={styles.panelMain}>
        {/* 顶栏：站点与编号退为辅助元信息，右侧聚焦评分与分级 */}
        <header className={styles.infoHeader}>
          <span className={styles.infoIdentity}>
            {SITE_LABELS[post.site]} · #{post.id}
          </span>
          <div className={styles.infoPills}>
            <span className={styles.scoreBadge} title="评分">
              ★ {post.score}
            </span>
            <span className={styles.ratingBadge} data-rating={post.rating}>
              {RATING_LABELS[post.rating]}
            </span>
          </div>
        </header>

        {/* 对称 Bento 规格卡：只保留分辨率与原图大小，左右严格等高 */}
        <div className={styles.specCard}>
          <div className={styles.specPrimaryRow}>
            <div className={styles.specItem}>
              <span className={styles.specLabel}>分辨率</span>
              <strong className={styles.specValue}>{resolutionText}</strong>
            </div>
            <span className={styles.specDivider} aria-hidden="true" />
            <div className={`${styles.specItem} ${styles.specItemGrow}`}>
              <span className={styles.specLabel}>原图大小</span>
              <div className={styles.specValueRow}>
                <strong className={styles.specValue}>{originalSizeText}</strong>
                {originalFormat !== null ? (
                  <span className={styles.formatBadge}>{originalFormat}</span>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* 主体标签区：优先展示画师/角色/作品，常规标签弱化边框 */}
        <section className={styles.tagSection} aria-label="标签">
          <TagList tags={post.tags} onTagSearch={onTagSearch} />
        </section>

        {/* 底部次要信息：统一对齐的弱化键值列表 */}
        <dl className={styles.metaFoot}>
          {uploader !== '' ? (
            <div className={styles.metaFootRow}>
              <dt>上传</dt>
              <dd title={uploader}>{uploader}</dd>
            </div>
          ) : null}
          <div className={styles.metaFootRow}>
            <dt>时间</dt>
            <dd>{formatCompactTime(post.createdAt)}</dd>
          </div>
          {sourceText !== '' ? (
            <div className={styles.metaFootRow}>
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
      </div>
    </aside>
  );
}
