import { EmptyState } from '@renderer/components/EmptyState';
import { ErrorState } from '@renderer/components/ErrorState';
import { FavoriteButton } from '@renderer/components/FavoriteButton';
import { LoadingState } from '@renderer/components/LoadingState';
import { Button } from '@renderer/components/ui/Button';
import { Icon } from '@renderer/components/ui/Icon';
import { downloadProgressRatio, type DownloadStatus, downloadStatusLabel } from '@shared/downloads';
import type { AppError } from '@shared/errors';
import { createAppError } from '@shared/errors';
import type { Post } from '@shared/models';
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { formatDailyDate, formatDailyDateParts, parseDailyCopyright } from './daily-utils';
import styles from './DailyPage.module.css';

export { formatDailyDate };

/** DR-076：Bing 是当前唯一具备 daily 能力的站点 */
const DAILY_SITE = 'bing' as const;
const SKELETON_COUNT = 8;
const FULLSCREEN_IDLE_DELAY_MS = 2000;
const CAROUSEL_INTERVAL_MS = 5000;
const WHEEL_STEP_COOLDOWN_MS = 320;
const WHEEL_STEP_MIN_DELTA = 6;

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

function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    document.documentElement.dataset['motion'] === 'reduced' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * 02 §4 / T-52：每日壁纸画廊页，固定展示 Bing 最近 8 天壁纸（日期倒序）。
 * 自成一体的画廊体验：横向轮播主舞台 + 底部 8 日胶片条，点击主图或按钮直接全屏纯享。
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
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fsIdle, setFsIdle] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  const [stageHovered, setStageHovered] = useState(false);
  const [docVisible, setDocVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [loadedHeroIds, setLoadedHeroIds] = useState<ReadonlySet<number>>(() => new Set());

  const loadedRef = useRef(false);
  const requestSeq = useRef(0);
  const noticeTimerRef = useRef<number | null>(null);
  const fsIdleTimerRef = useRef<number | null>(null);
  const wheelLockUntilRef = useRef(0);
  const heroStageRef = useRef<HTMLElement | null>(null);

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

  const clearFsIdleTimer = useCallback((): void => {
    if (fsIdleTimerRef.current !== null) {
      window.clearTimeout(fsIdleTimerRef.current);
      fsIdleTimerRef.current = null;
    }
  }, []);

  const wakeFsChrome = useCallback((): void => {
    clearFsIdleTimer();
    setFsIdle(false);
    if (!isFullscreen) return;
    fsIdleTimerRef.current = window.setTimeout(() => {
      fsIdleTimerRef.current = null;
      setFsIdle(true);
    }, FULLSCREEN_IDLE_DELAY_MS);
  }, [clearFsIdleTimer, isFullscreen]);

  useEffect(() => {
    if (!isFullscreen) {
      clearFsIdleTimer();
      return;
    }
    fsIdleTimerRef.current = window.setTimeout(() => {
      fsIdleTimerRef.current = null;
      setFsIdle(true);
    }, FULLSCREEN_IDLE_DELAY_MS);
    return clearFsIdleTimer;
  }, [clearFsIdleTimer, isFullscreen]);

  useEffect(() => {
    const syncFullscreen = (): void => {
      const activeFs =
        heroStageRef.current !== null && document.fullscreenElement === heroStageRef.current;
      setIsFullscreen(activeFs);
      if (!activeFs) {
        setFsIdle(false);
      } else {
        heroStageRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      if (document.fullscreenElement !== null) {
        void document.exitFullscreen().catch(() => undefined);
      }
    };
  }, []);

  const handleToggleFullscreen = useCallback(async (): Promise<void> => {
    const stage = heroStageRef.current;
    if (stage === null) return;
    try {
      if (document.fullscreenElement === stage) {
        await document.exitFullscreen();
      } else {
        await stage.requestFullscreen();
      }
    } catch {
      showNotice({ kind: 'error', text: '无法切换全屏模式' });
    }
  }, [showNotice]);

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

  const stepSelected = useCallback(
    (delta: number): void => {
      if (posts.length <= 1) return;
      setSelectedIndex((prev) => (prev + delta + posts.length) % posts.length);
    },
    [posts.length]
  );

  useEffect(() => {
    if (!isFullscreen) return;
    const stage = heroStageRef.current;
    if (stage === null) return;

    const handleWheel = (event: WheelEvent): void => {
      event.preventDefault();
      wakeFsChrome();
      if (posts.length <= 1) return;

      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(delta) < WHEEL_STEP_MIN_DELTA) return;

      const now = Date.now();
      if (now < wheelLockUntilRef.current) return;
      wheelLockUntilRef.current = now + WHEEL_STEP_COOLDOWN_MS;
      stepSelected(delta > 0 ? 1 : -1);
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      stage.removeEventListener('wheel', handleWheel);
    };
  }, [isFullscreen, posts.length, stepSelected, wakeFsChrome]);

  useEffect(() => {
    const handleVisibility = (): void => {
      setDocVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const safeSelectedIndex = posts.length === 0 ? 0 : Math.min(selectedIndex, posts.length - 1);
  const isCarouselRunning =
    active &&
    posts.length > 1 &&
    autoplay &&
    docVisible &&
    (!stageHovered || isFullscreen) &&
    !isReducedMotionPreferred();

  useEffect(() => {
    if (!isCarouselRunning) return;
    const timer = window.setTimeout(() => {
      stepSelected(1);
    }, CAROUSEL_INTERVAL_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isCarouselRunning, safeSelectedIndex, stepSelected]);

  const handleStageKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>): void => {
      if (isFullscreen) wakeFsChrome();
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepSelected(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepSelected(1);
      } else if (event.key === ' ') {
        if (event.target instanceof HTMLButtonElement) return;
        event.preventDefault();
        setAutoplay((prev) => !prev);
      }
    },
    [isFullscreen, stepSelected, wakeFsChrome]
  );

  const selectedPost = posts[safeSelectedIndex];

  const selectedDate =
    selectedPost === undefined
      ? null
      : formatDailyDateParts(selectedPost.createdAt, safeSelectedIndex);
  const selectedCopyright =
    selectedPost === undefined ? null : parseDailyCopyright(selectedPost.source);
  const selectedDownload =
    selectedPost === undefined ? undefined : downloadStates.get(selectedPost.id);
  const selectedRatio =
    selectedDownload === undefined ? null : downloadProgressRatio(selectedDownload);
  const selectedDownloading = isDownloadingStatus(selectedDownload?.status);
  const selectedDownloaded = selectedDownload?.status === 'done';

  const downloadLabel = selectedDownloaded
    ? '打开所在文件夹'
    : selectedDownloading && selectedDownload !== undefined
      ? downloadStatusLabel(selectedDownload.status, selectedRatio)
      : '下载原图';

  return (
    <div className={styles.page}>
      {notice !== null ? (
        <p
          className={styles.notice}
          data-kind={notice.kind}
          role={notice.kind === 'error' ? 'alert' : 'status'}
        >
          {notice.text}
        </p>
      ) : null}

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
            {/* 轮播主舞台 */}
            <section
              ref={heroStageRef}
              tabIndex={-1}
              className={styles.heroStage}
              data-fs-idle={isFullscreen && fsIdle ? 'true' : undefined}
              aria-roledescription="轮播图"
              aria-label={`正在预览 ${selectedDate.fullDate} 的每日壁纸`}
              onKeyDown={handleStageKeyDown}
              onPointerEnter={() => {
                setStageHovered(true);
              }}
              onPointerLeave={() => {
                setStageHovered(false);
              }}
              onPointerMove={() => {
                if (isFullscreen) wakeFsChrome();
              }}
              onPointerDown={() => {
                if (isFullscreen) wakeFsChrome();
              }}
            >
              <button
                type="button"
                className={styles.heroOpen}
                aria-label={
                  isFullscreen
                    ? `退出全屏：${selectedDate.fullDate} ${selectedCopyright.title}`
                    : `全屏预览：${selectedDate.fullDate} ${selectedCopyright.title}`
                }
                onClick={() => {
                  void handleToggleFullscreen();
                }}
              >
                <span
                  className={styles.heroTrack}
                  style={{ transform: `translate3d(-${safeSelectedIndex * 100}%, 0, 0)` }}
                >
                  {posts.map((post, idx) => {
                    const slideDate = formatDailyDateParts(post.createdAt, idx);
                    const slideCopy = parseDailyCopyright(post.source);
                    const isSlideLoaded = loadedHeroIds.has(post.id);
                    return (
                      <span
                        key={`${post.site}-${post.id}`}
                        className={styles.heroSlide}
                        aria-hidden={idx !== safeSelectedIndex}
                      >
                        {/* 缩略图瞬时垫底，高清 1920x1080 就绪后平滑淡入 */}
                        <img
                          src={post.previewUrl}
                          alt=""
                          aria-hidden="true"
                          className={styles.heroThumb}
                          referrerPolicy="no-referrer"
                        />
                        <img
                          src={post.sampleUrl}
                          alt={`${slideDate.fullDate} 每日壁纸：${slideCopy.title}`}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className={styles.heroImage}
                          data-loaded={isSlideLoaded ? 'true' : undefined}
                          onLoad={() => {
                            setLoadedHeroIds((prev) => {
                              if (prev.has(post.id)) return prev;
                              const next = new Set(prev);
                              next.add(post.id);
                              return next;
                            });
                          }}
                        />
                      </span>
                    );
                  })}
                </span>
              </button>

              {/* 顶部页码与轮播控制 */}
              <div className={styles.heroTop}>
                {posts.length > 1 ? (
                  <div className={styles.heroCounterGroup}>
                    <button
                      type="button"
                      className={styles.autoplayToggle}
                      aria-pressed={autoplay}
                      aria-label={autoplay ? '暂停轮播' : '开始轮播'}
                      title={autoplay ? '暂停轮播（Space）' : '开始轮播（Space）'}
                      onClick={(event) => {
                        event.stopPropagation();
                        setAutoplay((prev) => !prev);
                      }}
                    >
                      <Icon name={autoplay ? 'pause' : 'play'} />
                    </button>
                    <span className={styles.heroCounterDivider} aria-hidden="true" />
                    <span className={styles.heroCounterText}>
                      {formatCounter(safeSelectedIndex, posts.length)}
                    </span>
                  </div>
                ) : (
                  <span className={styles.heroCounter}>
                    {formatCounter(safeSelectedIndex, posts.length)}
                  </span>
                )}
              </div>

              {/* 左右切图浮标（循环轮播） */}
              <button
                type="button"
                className={`${styles.stageNav} ${styles.stageNavPrev}`}
                aria-label="上一张壁纸"
                disabled={posts.length <= 1}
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
                aria-label="下一张壁纸"
                disabled={posts.length <= 1}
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
                    className={styles.heroIconAction}
                    data-state={selectedDownloaded ? 'done' : selectedDownloading ? 'busy' : 'idle'}
                    aria-label={downloadLabel}
                    title={downloadLabel}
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
                  </button>

                  <button
                    type="button"
                    className={`${styles.heroActionPill} ${styles.heroPrimaryPill}`}
                    aria-pressed={isFullscreen}
                    aria-label={isFullscreen ? '退出全屏' : '全屏预览'}
                    onClick={(event) => {
                      event.stopPropagation();
                      void handleToggleFullscreen();
                    }}
                  >
                    <Icon name={isFullscreen ? 'exitFullscreen' : 'fullscreen'} />
                    <span>{isFullscreen ? '退出全屏' : '全屏'}</span>
                  </button>
                </div>
              </div>

              {/* 轮播倒计时细条 */}
              {isCarouselRunning ? (
                <span
                  key={safeSelectedIndex}
                  className={styles.carouselProgress}
                  style={{ animationDuration: `${CAROUSEL_INTERVAL_MS}ms` }}
                  aria-hidden="true"
                />
              ) : null}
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
    </div>
  );
}
