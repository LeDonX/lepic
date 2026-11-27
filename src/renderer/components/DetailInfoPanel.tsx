import { type DownloadVariant, hasJpegVariant } from '@shared/downloads';
import type { Post } from '@shared/models';
import { formatFileSize } from '@shared/viewer';
import type { ReactElement } from 'react';
import { useEffect, useRef, useState } from 'react';

import { Button, IconButton } from './ui/Button';
import styles from './DetailOverlay.module.css';
import { ProgressBar } from './ProgressBar';
import { TagList } from './TagList';

const RATING_LABELS: Record<Post['rating'], string> = {
  safe: '安全',
  questionable: '可疑',
  explicit: '限制级'
};

type PanelMenu = 'variants' | 'details';

export interface DetailInfoPanelProps {
  post: Post;
  /** 02 §5.3 / T-21：收藏状态与切换，与已看独立 */
  favorited: boolean;
  onToggleFavorite(post: Post): void;
  /** 02 §5.3 / T-23：下载入队与当前任务状态文案 */
  downloadStatus: string | null;
  /** T-26：当前任务进度；null 表示总量未知，显示不定进度 */
  downloadRatio: number | null;
  downloadFailure: string | null;
  /** DR-050：已下载时展示“打开所在文件夹”与“重新下载”，不再展示“下载” */
  downloaded: boolean;
  /** DR-051：站点提供独立 JPG 时由按钮展开二级菜单，`variant` 表示用户所选格式 */
  onDownload(post: Post, variant?: DownloadVariant): void;
  onReveal(post: Post): void;
  onRedownload(post: Post, variant?: DownloadVariant): void;
  onTagSearch(name: string): void;
  /** 07 DR-069：标签关注入口，状态由详情面板统一维护 */
  onFollowTag?(name: string): void;
  followedTags?: ReadonlySet<string>;
  followPendingTag?: string | null;
  followError?: string | null;
}

/**
 * 02 §5.2 / DR-115：紧凑信息栏——常驻仅尺寸、文件大小与标签；
 * 评分 / 分级 / 上传时间 / 来源收进「更多信息」二级菜单；
 * 收藏、打开文件夹与下载固定在右下角。
 */
export function DetailInfoPanel({
  post,
  favorited,
  onToggleFavorite,
  downloadStatus,
  downloadRatio,
  downloadFailure,
  downloaded,
  onDownload,
  onReveal,
  onRedownload,
  onTagSearch,
  onFollowTag,
  followedTags,
  followPendingTag = null,
  followError = null
}: DetailInfoPanelProps): ReactElement {
  const hasVariants = hasJpegVariant(post);
  /** 菜单记录所属图片 id，切换图片后自动收起，避免显示上一张的选项 */
  const [menu, setMenu] = useState<{ postId: number; kind: PanelMenu } | null>(null);
  const variantsOpen = menu !== null && menu.postId === post.id && menu.kind === 'variants';
  const detailsOpen = menu !== null && menu.postId === post.id && menu.kind === 'details';
  const menuActive = variantsOpen || detailsOpen;
  const asideRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!menuActive) return;
    const handlePointerDown = (event: PointerEvent): void => {
      if (!asideRef.current?.contains(event.target as Node)) setMenu(null);
    };
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      // 菜单打开时 Esc 只收起菜单，并阻止冒泡到查看器的关闭处理
      event.preventDefault();
      event.stopPropagation();
      setMenu(null);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [menuActive]);

  const toggleMenu = (kind: PanelMenu): void => {
    setMenu(menuActive && menu?.kind === kind ? null : { postId: post.id, kind });
  };

  // T-53：来源字段可能是「名称（主页）」形式，单独标注并按需提供可点击链接
  const sourceText = post.source?.trim() ?? '';
  const sourceUrl = sourceText.match(/https?:\/\/[^\s（）]+/)?.[0] ?? null;

  const selectVariant = (variant: DownloadVariant): void => {
    setMenu(null);
    if (downloaded) onRedownload(post, variant);
    else onDownload(post, variant);
  };

  return (
    <aside className={styles.infoPanel} aria-label="图片信息" ref={asideRef}>
      <div className={styles.panelMain}>
        <div className={styles.summaryRow}>
          <span className={styles.summaryValue}>
            {post.width}×{post.height}
          </span>
          <span className={styles.summaryDot} aria-hidden="true">
            ·
          </span>
          <span className={styles.summaryValue}>{formatFileSize(post.fileSize)}</span>
          <div className={styles.detailsAnchor}>
            <Button
              size="sm"
              type="button"
              className={styles.detailsButton}
              aria-haspopup="dialog"
              aria-expanded={detailsOpen}
              onClick={() => toggleMenu('details')}
            >
              更多信息
              <span aria-hidden="true" className={styles.menuCaret}>
                ▾
              </span>
            </Button>
            {detailsOpen ? (
              <dl className={styles.detailsMenu}>
                <div className={styles.metaRow}>
                  <dt>评分</dt>
                  <dd>★ {post.score}</dd>
                </div>
                <div className={styles.metaRow}>
                  <dt>分级</dt>
                  <dd data-rating={post.rating}>{RATING_LABELS[post.rating]}</dd>
                </div>
                <div className={styles.metaRow}>
                  <dt>上传时间</dt>
                  <dd>{new Date(post.createdAt).toLocaleString('zh-CN')}</dd>
                </div>
                <div className={styles.metaRow}>
                  <dt>来源</dt>
                  <dd className={styles.sourceValue}>
                    {sourceText === '' ? (
                      '—'
                    ) : sourceUrl !== null ? (
                      <a
                        className={styles.sourceLink}
                        href={sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        {sourceText}
                      </a>
                    ) : (
                      sourceText
                    )}
                  </dd>
                </div>
              </dl>
            ) : null}
          </div>
        </div>

        <section className={styles.tagSection} aria-label="标签">
          <h3 className={styles.infoHeading}>标签</h3>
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

      <div className={styles.panelActions}>
        {downloadStatus !== null ? (
          <div className={styles.panelProgress}>
            <p className={styles.downloadStatus} role="status">
              {downloadStatus}
            </p>
            <ProgressBar ratio={downloadRatio} label="当前图片下载进度" />
          </div>
        ) : null}
        {downloadFailure !== null ? (
          <p className={styles.panelError} role="alert">
            {downloadFailure}
          </p>
        ) : null}

        <IconButton
          size="sm"
          type="button"
          className={styles.iconAction}
          data-favorited={favorited ? 'true' : undefined}
          aria-pressed={favorited}
          aria-label={favorited ? '取消收藏' : '收藏'}
          title={favorited ? '取消收藏' : '收藏'}
          onClick={() => onToggleFavorite(post)}
        >
          <span aria-hidden="true">{favorited ? '★' : '☆'}</span>
        </IconButton>

        {downloaded ? (
          <IconButton
            size="sm"
            type="button"
            className={styles.iconAction}
            aria-label="打开所在文件夹"
            title="打开所在文件夹"
            onClick={() => onReveal(post)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          </IconButton>
        ) : null}

        {hasVariants ? (
          <div className={styles.downloadMenu}>
            <Button
              variant="primary"
              size="sm"
              type="button"
              className={styles.primaryAction}
              aria-haspopup="menu"
              aria-expanded={variantsOpen}
              onClick={() => toggleMenu('variants')}
            >
              {downloaded ? '重新下载' : '下载'}
              <span aria-hidden="true" className={styles.menuCaret}>
                ▾
              </span>
            </Button>
            {variantsOpen ? (
              <div className={styles.downloadVariantMenu} role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className={styles.variantItem}
                  onClick={() => selectVariant('original')}
                >
                  <span>原图</span>
                  <span className={styles.variantSize}>{formatFileSize(post.fileSize)}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={styles.variantItem}
                  onClick={() => selectVariant('jpeg')}
                >
                  <span>较小 JPG</span>
                  <span className={styles.variantSize}>
                    {formatFileSize(post.jpegFileSize ?? 0)}
                  </span>
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <Button
            variant="primary"
            size="sm"
            type="button"
            className={styles.primaryAction}
            onClick={() => {
              if (downloaded) onRedownload(post);
              else onDownload(post);
            }}
          >
            {downloaded ? '重新下载' : '下载'}
          </Button>
        )}
      </div>
    </aside>
  );
}
