import { DetailOverlay } from '@renderer/components/DetailOverlay';
import { EmptyState } from '@renderer/components/EmptyState';
import { ErrorState } from '@renderer/components/ErrorState';
import { FavoriteButton } from '@renderer/components/FavoriteButton';
import { LoadingState } from '@renderer/components/LoadingState';
import { Button, IconButton } from '@renderer/components/ui/Button';
import { Icon } from '@renderer/components/ui/Icon';
import { downloadProgressRatio, type DownloadStatus, downloadStatusLabel } from '@shared/downloads';
import type { AppError } from '@shared/errors';
import { createAppError } from '@shared/errors';
import type { Post } from '@shared/models';
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  formatAspectRatio,
  formatDailyDate,
  formatDailyDateParts,
  parseDailyCopyright
} from './daily-utils';
import styles from './DailyPage.module.css';

export { formatDailyDate };

/** DR-076：Bing 是当前唯一具备 daily 能力的站点 */
const DAILY_SITE = 'bing' as const;
const SKELETON_COUNT = 8;

interface DailyDownloadState {
  taskId: string;
  status: DownloadStatus;
  bytesDone: number;
  bytesTotal: number;
}

interface DailyNotice {
  kind: 'info' | 'success' | 'error';
  text: string;
}

export interface DailyPageProps {
  /** 页面常驻挂载（App 用 hidden 切换），首次激活时才请求，避免启动即发网络请求 */
  active: boolean;
}

function isDownloadingStatus(status: DownloadStatus | undefined): boolean {
  return status === 'queued' || status === 'downloading' || status === 'verifying';
}

function formatCounter(index: number, total: number): string {
  return `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
}

/**
 * 02 §4 / T-52：每日壁纸画廊页，固定展示 Bing 最近 8 天壁纸（日期倒序）。
 * 采用「环境光晕 + 巨幕主舞台 + 底部 8 日胶片条」布局，支持页内切图、收藏、单张/批量下载与统一查看器。
 */
export function DailyPage({ active }: DailyPageProps): ReactElement {
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [notice, setNotice] = useState<DailyNotice | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<ReadonlySet<number>>(() => new Set());
  const [downloadStates, setDownloadStates] = useState<ReadonlyMap<number, DailyDownloadState>>(
    () => new Map()
  );
  const [batchDownloading, setBatchDownloading] = useState(false);
  const [loadedHeroIds, setLoadedHeroIds] = useState<ReadonlySet<number>>(() => new Set());
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [viewerSource, setViewerSource] = useState<HTMLButtonElement>();

  const loadedRef = useRef(false);
  const requestSeq = useRef(0);
  const noticeTimerRef = useRef<number | null>(null);
  const heroOpenRef = useRef<HTMLButtonElement | null>(null);

  const showNotice = useCallback((next: DailyNotice, autoClearMs = 3400): void => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
    setNotice(next);
    if (next.kind !== 'error' && autoClearMs > 0) {
      noticeTimerRef.current = window.setTimeout(() => {
        noticeTimerRef.current = null;
        setNotice(null);
      }, autoClearMs);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const load = useCallback(async (): Promise<void> => {
    requestSeq.current += 1;
    const seq = requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const result = await window.booru.listDaily({ site: DAILY_SITE });
      if (requestSeq.current !== seq) return;
      if (!result.ok) {
        setError(result.error);
        setPosts([]);
        return;
      }
      setPosts(result.data.posts);
      setSelectedIndex((prev) =>
        result.data.posts.length === 0 ? 0 : Math.min(prev, result.data.posts.length - 1)
      );
    } catch {
      if (requestSeq.current !== seq) return;
      setError(createAppError('NETWORK', '每日壁纸加载失败，请检查网络后重试'));
      setPosts([]);
    } finally {
      if (requestSeq.current === seq) setLoading(false);
    }
  }, []);

  const loadFavorites = useCallback(async (): Promise<void> => {
    try {
      const result = await window.booru.listFavorites({ site: DAILY_SITE });
      if (!result.ok) return;
      setFavoriteIds(new Set(result.data.posts.map((post) => post.id)));
    } catch {
      // 收藏状态只影响按钮高亮与角标，读取失败不阻断展示
    }
  }, []);

  const loadDownloads = useCallback(async (): Promise<void> => {
    try {
      const result = await window.booru.listDownloads();
      if (!result.ok) return;
      const next = new Map<number, DailyDownloadState>();
      for (const task of result.data) {
        if (task.site !== DAILY_SITE) continue;
        const existing = next.get(task.postId);
        // 优先保留已完成状态；其余用最新任务覆盖
        if (existing?.status === 'done' && task.status !== 'done') continue;
        next.set(task.postId, {
          taskId: task.id,
          status: task.status,
          bytesDone: task.bytesDone,
          bytesTotal: task.bytesTotal
        });
      }
      setDownloadStates(next);
    } catch {
      // 下载状态读取失败不影响壁纸浏览
    }
  }, []);

  useEffect(() => {
    if (!active || loadedRef.current) return;
    loadedRef.current = true;
    void load();
    void loadFavorites();
    void loadDownloads();
  }, [active, load, loadDownloads, loadFavorites]);

  // 订阅实时下载进度，让主舞台下载按钮与底部胶片条角标同步更新
  useEffect(() => {
    return window.booru.onDownloadProgress((event) => {
      if (event.site !== DAILY_SITE) return;
      setDownloadStates((prev) => {
        const next = new Map(prev);
        next.set(event.postId, {
          taskId: event.taskId,
          status: event.status,
          bytesDone: event.bytesDone,
          bytesTotal: event.bytesTotal
        });
        return next;
      });
    });
  }, []);

  const handleRefresh = useCallback((): void => {
    void load();
    void loadFavorites();
    void loadDownloads();
  }, [load, loadDownloads, loadFavorites]);

  const toggleFavorite = useCallback(
    async (post: Post): Promise<boolean> => {
      try {
        const result = await window.booru.toggleFavorite({ site: post.site, post });
        if (!result.ok) {
          showNotice({ kind: 'error', text: result.error.message });
          return false;
        }
        setFavoriteIds((previous) => {
          const next = new Set(previous);
          if (result.data.favorited) next.add(post.id);
          else next.delete(post.id);
          return next;
        });
        return result.data.favorited;
      } catch {
        showNotice({ kind: 'error', text: '收藏操作失败，请稍后重试' });
        return false;
      }
    },
    [showNotice]
  );

  const handleDownloadOne = useCallback(
    async (post: Post): Promise<void> => {
      const existing = downloadStates.get(post.id);
      if (existing?.status === 'done') {
        try {
          const reveal = await window.booru.revealDownload({ taskId: existing.taskId });
          if (!reveal.ok) {
            showNotice({ kind: 'error', text: reveal.error.message });
          }
        } catch {
          showNotice({ kind: 'error', text: '无法打开下载文件夹' });
        }
        return;
      }

      try {
        const result = await window.booru.enqueueDownloads({
          site: post.site,
          posts: [post]
        });
        if (!result.ok) {
          showNotice({ kind: 'error', text: result.error.message });
          return;
        }
        const taskId = result.data.taskIds[0];
        if (taskId === undefined) {
          showNotice({
            kind: 'info',
            text: result.data.skipped > 0 ? '该壁纸已下载，已自动跳过' : '下载入队失败'
          });
          return;
        }
        setDownloadStates((prev) => {
          const next = new Map(prev);
          next.set(post.id, {
            taskId,
            status: 'queued',
            bytesDone: 0,
            bytesTotal: post.fileSize
          });
          return next;
        });
        showNotice({ kind: 'success', text: '已加入下载队列（1920 × 1080）' });
      } catch {
        showNotice({ kind: 'error', text: '下载入队失败，请稍后重试' });
      }
    },
    [downloadStates, showNotice]
  );

  const handleDownloadAll = useCallback(async (): Promise<void> => {
    if (posts.length === 0 || batchDownloading) return;
    setBatchDownloading(true);
    try {
      const result = await window.booru.enqueueDownloads({
        site: DAILY_SITE,
        posts
      });
      if (!result.ok) {
        showNotice({ kind: 'error', text: result.error.message });
        return;
      }
      const added = result.data.taskIds.length;
      const skipped = result.data.skipped;
      if (added === 0 && skipped > 0) {
        showNotice({ kind: 'info', text: `全部 ${skipped} 张壁纸已在下载目录中` });
      } else if (skipped > 0) {
        showNotice({
          kind: 'success',
          text: `已加入 ${added} 张壁纸，跳过 ${skipped} 张已下载`
        });
      } else {
        showNotice({ kind: 'success', text: `已将 ${added} 张壁纸全部加入下载队列` });
      }
      void loadDownloads();
    } catch {
      showNotice({ kind: 'error', text: '批量下载失败，请稍后重试' });
    } finally {
      setBatchDownloading(false);
    }
  }, [batchDownloading, loadDownloads, posts, showNotice]);

  const openViewerAt = useCallback((index: number, source?: HTMLButtonElement): void => {
    setSelectedIndex(index);
    setViewerSource(source ?? heroOpenRef.current ?? undefined);
    setViewerIndex(index);
  }, []);

  const stepSelected = useCallback(
    (delta: number): void => {
      if (posts.length === 0) return;
      setSelectedIndex((prev) => Math.max(0, Math.min(posts.length - 1, prev + delta)));
    },
    [posts.length]
  );

  const handleStageKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>): void => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepSelected(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepSelected(1);
      }
    },
    [stepSelected]
  );

  const safeSelectedIndex = posts.length === 0 ? 0 : Math.min(selectedIndex, posts.length - 1);
  const selectedPost = posts[safeSelectedIndex];
  const viewerPost = viewerIndex !== null ? posts[viewerIndex] : undefined;

  const selectedDate =
    selectedPost === undefined
      ? null
      : formatDailyDateParts(selectedPost.createdAt, safeSelectedIndex);
  const selectedCopyright =
    selectedPost === undefined ? null : parseDailyCopyright(selectedPost.source);
  const selectedAspect =
    selectedPost === undefined ? null : formatAspectRatio(selectedPost.width, selectedPost.height);
  const selectedDownload =
    selectedPost === undefined ? undefined : downloadStates.get(selectedPost.id);
  const selectedRatio =
    selectedDownload === undefined ? null : downloadProgressRatio(selectedDownload);
  const selectedDownloading = isDownloadingStatus(selectedDownload?.status);
  const selectedDownloaded = selectedDownload?.status === 'done';
  const heroFullReady = selectedPost !== undefined && loadedHeroIds.has(selectedPost.id);

  const newestDate = posts[0] === undefined ? null : formatDailyDateParts(posts[0].createdAt, 0);
  const favCountInDaily = posts.filter((post) => favoriteIds.has(post.id)).length;
  const downloadedCountInDaily = posts.filter(
    (post) => downloadStates.get(post.id)?.status === 'done'
  ).length;
  const allDownloaded = posts.length > 0 && downloadedCountInDaily === posts.length;

  const downloadButtonLabel = selectedDownloaded
    ? '打开文件夹'
    : selectedDownloading && selectedDownload !== undefined
      ? downloadStatusLabel(selectedDownload.status, selectedRatio)
      : '下载原图';

  return (
    <div className={styles.page}>
      {/* 环境光晕：取当前选中壁纸的低饱和柔光铺底，随切日平滑过渡 */}
      {selectedPost !== undefined ? (
        <div className={styles.ambient} aria-hidden="true">
          <img
            key={selectedPost.id}
            src={selectedPost.previewUrl}
            alt=""
            className={styles.ambientImage}
            referrerPolicy="no-referrer"
          />
        </div>
      ) : null}

      <header className={styles.header}>
        <div className={styles.headerLead}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>每日壁纸</h1>
            <span className={styles.sourcePill}>Bing 精选</span>
          </div>
          <p className={styles.subtitle}>
            {newestDate !== null ? `最新 ${newestDate.shortDate} · ` : ''}最近 8 天
            {favCountInDaily > 0 ? ` · 已收藏 ${favCountInDaily}` : ''}
            {downloadedCountInDaily > 0 ? ` · 已保存 ${downloadedCountInDaily}` : ''}
          </p>
        </div>

        <div className={styles.headerActions}>
          {notice !== null ? (
            <p
              className={styles.notice}
              data-kind={notice.kind}
              role={notice.kind === 'error' ? 'alert' : 'status'}
            >
              {notice.text}
            </p>
          ) : null}

          {posts.length > 0 ? (
            <Button
              size="sm"
              variant="secondary"
              loading={batchDownloading}
              disabled={allDownloaded || loading}
              className={styles.headerButton}
              onClick={() => {
                void handleDownloadAll();
              }}
            >
              <Icon name={allDownloaded ? 'check' : 'download'} />
              <span>{allDownloaded ? '已全部保存' : '保存全部'}</span>
            </Button>
          ) : null}

          <IconButton
            size="sm"
            variant="secondary"
            aria-label="刷新每日壁纸"
            title="刷新每日壁纸"
            disabled={loading}
            className={`${styles.headerButton} ${loading ? styles.spinning : ''}`}
            onClick={handleRefresh}
          >
            <Icon name="refresh" />
          </IconButton>
        </div>
      </header>

      <div className={styles.content}>
        {error !== null ? (
          <ErrorState
            error={error}
            onRetry={() => {
              handleRefresh();
            }}
          />
        ) : loading && posts.length === 0 ? (
          <div className={styles.gallery} aria-busy="true" aria-label="正在加载每日壁纸">
            <div className={`${styles.heroSkeleton} ${styles.shimmer}`}>
              <LoadingState
                illustration="loading-daily"
                title="正在加载每日壁纸"
                description="正在取回今日与近期精选高清风景"
              />
            </div>
            <div className={styles.strip}>
              {Array.from({ length: SKELETON_COUNT }, (_, idx) => (
                <div key={idx} className={`${styles.stripSkeleton} ${styles.shimmer}`} />
              ))}
            </div>
          </div>
        ) : posts.length === 0 ||
          selectedPost === undefined ||
          selectedDate === null ||
          selectedCopyright === null ? (
          <EmptyState
            title="暂时没有每日壁纸"
            description="稍后重试，或检查网络连接。"
            illustration="empty-daily"
          >
            <Button size="sm" variant="primary" onClick={handleRefresh}>
              重新加载
            </Button>
          </EmptyState>
        ) : (
          <div className={styles.gallery}>
            {/* 巨幕主舞台 */}
            <section
              className={styles.heroStage}
              aria-label={`正在预览 ${selectedDate.fullDate} 的每日壁纸`}
              onKeyDown={handleStageKeyDown}
            >
              <button
                ref={heroOpenRef}
                type="button"
                className={styles.heroOpen}
                aria-label={`查看大图：${selectedDate.fullDate} ${selectedCopyright.title}`}
                onClick={(event) => {
                  openViewerAt(safeSelectedIndex, event.currentTarget);
                }}
              >
                <span className={styles.heroMedia}>
                  {/* 缩略图瞬时垫底，高清 1920x1080 就绪后平滑淡入 */}
                  <img
                    src={selectedPost.previewUrl}
                    alt=""
                    aria-hidden="true"
                    className={styles.heroThumb}
                    referrerPolicy="no-referrer"
                  />
                  <img
                    key={selectedPost.id}
                    src={selectedPost.sampleUrl}
                    alt={`${selectedDate.fullDate} 每日壁纸：${selectedCopyright.title}`}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={styles.heroImage}
                    data-loaded={heroFullReady ? 'true' : undefined}
                    onLoad={() => {
                      setLoadedHeroIds((prev) => {
                        if (prev.has(selectedPost.id)) return prev;
                        const next = new Set(prev);
                        next.add(selectedPost.id);
                        return next;
                      });
                    }}
                  />
                </span>
                <span className={styles.heroSheen} aria-hidden="true" />
              </button>

              {/* 顶部信息角标 */}
              <div className={styles.heroTop}>
                <div className={styles.heroBadges}>
                  {selectedDate.relativeLabel !== null ? (
                    <span
                      className={styles.heroBadge}
                      data-today={safeSelectedIndex === 0 ? 'true' : undefined}
                    >
                      {safeSelectedIndex === 0 ? (
                        <span className={styles.todayDot} aria-hidden="true" />
                      ) : null}
                      {selectedDate.relativeLabel}
                    </span>
                  ) : null}
                  <span className={styles.heroBadge}>
                    {selectedPost.width} × {selectedPost.height}
                    {selectedAspect !== null ? ` · ${selectedAspect}` : ''}
                  </span>
                </div>

                <span className={styles.heroCounter}>
                  {formatCounter(safeSelectedIndex, posts.length)}
                </span>
              </div>

              {/* 左右切图浮标 */}
              <button
                type="button"
                className={`${styles.stageNav} ${styles.stageNavPrev}`}
                aria-label="查看更新一天"
                disabled={safeSelectedIndex === 0}
                onClick={(event) => {
                  event.stopPropagation();
                  stepSelected(-1);
                }}
              >
                <Icon name="left" />
              </button>
              <button
                type="button"
                className={`${styles.stageNav} ${styles.stageNavNext}`}
                aria-label="查看更早一天"
                disabled={safeSelectedIndex >= posts.length - 1}
                onClick={(event) => {
                  event.stopPropagation();
                  stepSelected(1);
                }}
              >
                <Icon name="right" />
              </button>

              {/* 底部渐暗浮层：日历式日期 + 完整标题 + 署名 + 快捷操作坞 */}
              <div className={styles.heroFooter}>
                <div className={styles.heroInfo}>
                  <div className={styles.heroDateBlock}>
                    <span className={styles.heroDayNum}>{selectedDate.dayNumber}</span>
                    <span className={styles.heroDateDivider} aria-hidden="true" />
                    <div className={styles.heroDateMeta}>
                      <span className={styles.heroMonthYear}>
                        {selectedDate.yearLabel}年{selectedDate.monthLabel}
                      </span>
                      <span className={styles.heroWeekday}>{selectedDate.weekdayFull}</span>
                    </div>
                  </div>

                  <div className={styles.heroText}>
                    <h2 className={styles.heroTitle}>{selectedCopyright.title}</h2>
                    {selectedCopyright.credit !== null ? (
                      <p className={styles.heroCredit}>{selectedCopyright.credit}</p>
                    ) : null}
                  </div>
                </div>

                <div className={styles.heroActions}>
                  <FavoriteButton
                    post={selectedPost}
                    favorited={favoriteIds.has(selectedPost.id)}
                    onToggleFavorite={toggleFavorite}
                    variant="ghost"
                    className={styles.heroFavButton}
                  />

                  <button
                    type="button"
                    className={styles.heroActionPill}
                    data-state={selectedDownloaded ? 'done' : selectedDownloading ? 'busy' : 'idle'}
                    onClick={(event) => {
                      event.stopPropagation();
                      void handleDownloadOne(selectedPost);
                    }}
                  >
                    {selectedDownloading ? (
                      <span className={styles.actionSpinner} aria-hidden="true" />
                    ) : (
                      <Icon name={selectedDownloaded ? 'folder' : 'download'} />
                    )}
                    <span>{downloadButtonLabel}</span>
                  </button>

                  <button
                    type="button"
                    className={`${styles.heroActionPill} ${styles.heroPrimaryPill}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      openViewerAt(safeSelectedIndex, heroOpenRef.current ?? event.currentTarget);
                    }}
                  >
                    <Icon name="external" />
                    <span>查看大图</span>
                  </button>
                </div>
              </div>
            </section>

            {/* 底部 8 日胶片条 */}
            <nav className={styles.strip} aria-label="最近 8 天壁纸">
              {posts.map((post, idx) => {
                const parts = formatDailyDateParts(post.createdAt, idx);
                const copy = parseDailyCopyright(post.source);
                const isSelected = idx === safeSelectedIndex;
                const isFav = favoriteIds.has(post.id);
                const isDone = downloadStates.get(post.id)?.status === 'done';

                return (
                  <button
                    key={`${post.site}-${post.id}`}
                    type="button"
                    className={styles.stripCard}
                    data-active={isSelected ? 'true' : undefined}
                    aria-pressed={isSelected}
                    aria-label={`${parts.fullDate}：${copy.title}${isFav ? '（已收藏）' : ''}${isDone ? '（已保存）' : ''}`}
                    title={`${parts.fullDate} · ${copy.title}`}
                    onClick={() => {
                      setSelectedIndex(idx);
                    }}
                    onDoubleClick={(event) => {
                      openViewerAt(idx, event.currentTarget);
                    }}
                  >
                    <img
                      src={post.previewUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={styles.stripImage}
                    />
                    <span className={styles.stripScrim} aria-hidden="true" />

                    {isFav || isDone ? (
                      <span className={styles.stripStatus} aria-hidden="true">
                        {isFav ? <span className={styles.statusFav} title="已收藏" /> : null}
                        {isDone ? <span className={styles.statusDone} title="已保存" /> : null}
                      </span>
                    ) : null}

                    <span className={styles.stripMeta}>
                      <span className={styles.stripDate}>{parts.shortDate}</span>
                      <span className={styles.stripWeekday}>
                        {parts.relativeLabel === '今日壁纸' ? '今日' : parts.weekday}
                      </span>
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      {viewerPost === undefined ? null : (
        <DetailOverlay
          source={viewerSource}
          posts={posts}
          index={viewerIndex ?? 0}
          favorited={favoriteIds.has(viewerPost.id)}
          onToggleFavorite={toggleFavorite}
          onIndexChange={(index) => {
            setViewerIndex(index);
            setSelectedIndex(index);
          }}
          onClose={() => {
            setViewerIndex(null);
          }}
          onTagSearch={() => {
            // Bing 壁纸没有标签体系，查看器内的标签搜索入口保持惰性
          }}
        />
      )}
    </div>
  );
}
