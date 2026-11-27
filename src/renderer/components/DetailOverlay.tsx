import { useImageSnapshot } from '@renderer/hooks/useImageSnapshot';
import { isSiteId } from '@shared/constants';
import {
  downloadProgressRatio,
  downloadSource,
  type DownloadStatus,
  downloadStatusLabel,
  type DownloadVariant
} from '@shared/downloads';
import type { Post } from '@shared/models';
import {
  resetViewerTransform,
  stepIndex,
  stepZoom,
  type ViewerTransform,
  zoomAtPoint
} from '@shared/viewer';
import type { MouseEvent, PointerEvent, ReactElement } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Button } from './ui/Button';
import { DetailInfoPanel } from './DetailInfoPanel';
import styles from './DetailOverlay.module.css';
import { DetailQueue } from './DetailQueue';
import { ImageProgress } from './ImageProgress';
import { ZoomLayer } from './ZoomLayer';

export interface DetailOverlayProps {
  posts: readonly Post[];
  index: number;
  /** T-21：当前图片是否已收藏，与已看状态独立 */
  favorited: boolean;
  onToggleFavorite(post: Post): void;
  onIndexChange(index: number): void;
  onClose(): void;
  onTagSearch(name: string): void;
}

interface ImageLoadErrorProps {
  title: string;
  message?: string;
  onRetry(): void;
}

/** T-23：当前图片的下载任务状态；切换图片后只展示匹配 postId 的那一条 */
interface DownloadNotice {
  postId: number;
  taskId: string;
  status: DownloadStatus;
  bytesDone: number;
  bytesTotal: number;
  error: string | null;
}

function ImageLoadError({ title, message, onRetry }: ImageLoadErrorProps): ReactElement {
  return (
    <div className={styles.loadError} role="alert">
      <p className={styles.loadErrorTitle}>{title}</p>
      {message !== undefined ? <p className={styles.loadErrorDetail}>{message}</p> : null}
      <Button size="sm" type="button" className={styles.retryButton} onClick={onRetry}>
        重试
      </Button>
    </div>
  );
}

/** DR-111：信息栏 / 队列的 hover 触发区在自身矩形基础上向外延伸的距离 */
const HOVER_ZONE_MARGIN = 24;

/** DR-112：顶部返回按钮的唤出区域高度 */
const TOP_BACK_ZONE = 96;

function isPointInExpandedRect(
  element: HTMLElement | null,
  clientX: number,
  clientY: number,
  margin: number
): boolean {
  if (element === null) return false;
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  return (
    clientX >= rect.left - margin &&
    clientX <= rect.right + margin &&
    clientY >= rect.top - margin &&
    clientY <= rect.bottom + margin
  );
}

/**
 * 02 §5 / DR-099：覆盖式详情面板。面板覆盖右侧白卡，侧栏与外壳保持可见；
 * 打开时顶部工具栏、右侧信息栏、底部队列与左右箭头一起显示，1s 后一起淡出，
 * 鼠标靠近任意边缘时全部重新出现；切图沿用当前显隐状态，不重新计时。
 * DR-104 / DR-105：只加载 sample，原图仅在下载时获取，sample 就绪前用结果页缩略图占位。
 */
export function DetailOverlay({
  posts,
  index,
  favorited,
  onToggleFavorite,
  onIndexChange,
  onClose,
  onTagSearch
}: DetailOverlayProps): ReactElement | null {
  const post = posts[index];
  const currentSite = post?.site;
  /** 关注只支持 booru 站点；第三方图库没有标签体系 */
  const followSite = isSiteId(currentSite) ? currentSite : undefined;
  const currentPostId = post?.id;
  /** DR-104：查看器只加载预览图，原图仅在下载时获取 */
  const sample = useImageSnapshot(post?.sampleUrl ?? '');
  const [transform, setTransform] = useState<ViewerTransform>(resetViewerTransform);
  /** DR-111：队列与信息栏仅在指针靠近它们自身（外扩 24px）时显示 */
  const [hovered, setHovered] = useState(false);
  /** DR-112：顶部返回按钮仅在指针进入白卡上部分时显示 */
  const [backVisible, setBackVisible] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<DownloadNotice | null>(null);
  const [downloadError, setDownloadError] = useState<{ postId: number; message: string } | null>(
    null
  );
  /** 07 DR-069：查看器内关注标签；集合按当前站点加载 */
  const [followedTags, setFollowedTags] = useState<ReadonlySet<string>>(() => new Set());
  const [followPendingTag, setFollowPendingTag] = useState<string | null>(null);
  const [followError, setFollowError] = useState<{ postId: number; message: string } | null>(null);
  /** DR-050：当前图片已完成的任务，存在时信息栏改为展示打开文件夹与重新下载 */
  const [downloadedTask, setDownloadedTask] = useState<{
    postId: number;
    taskId: string;
  } | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const infoZoneRef = useRef<HTMLDivElement | null>(null);
  const queueZoneRef = useRef<HTMLDivElement | null>(null);
  const nextButtonRef = useRef<HTMLButtonElement | null>(null);

  // DR-050：切图时查询该图是否已有完成任务；异步查询避免同步 setState
  useEffect(() => {
    if (currentSite === undefined || currentPostId === undefined) return;
    let active = true;
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const result = await window.booru.listDownloads();
          if (!active || !result.ok) return;
          const match = result.data.find(
            (task) =>
              task.site === currentSite && task.postId === currentPostId && task.status === 'done'
          );
          setDownloadedTask(
            match === undefined ? null : { postId: currentPostId, taskId: match.id }
          );
        } catch {
          if (active) setDownloadedTask(null);
        }
      })();
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [currentSite, currentPostId]);

  // DR-069：切站时重读关注标签，只影响按钮文案，失败静默
  useEffect(() => {
    if (followSite === undefined) return;
    let active = true;
    void (async () => {
      try {
        const result = await window.booru.listFollows({ site: followSite });
        if (!active || !result.ok) return;
        setFollowedTags(new Set(result.data.map((item) => item.tag)));
      } catch {
        // 关注状态读取失败不阻断查看器
      }
    })();
    return () => {
      active = false;
    };
  }, [followSite]);

  // DR-069：标签关注入口；成功后立即切换为「已关注」，首次拉取失败给出内联提示
  const handleFollowTag = useCallback(
    (name: string): void => {
      if (post === undefined) return;
      const target = post;
      if (!isSiteId(target.site)) return;
      const site = target.site;
      setFollowPendingTag(name);
      setFollowError(null);
      void (async () => {
        try {
          const result = await window.booru.addFollow({ site, tag: name });
          if (!result.ok) {
            setFollowError({ postId: target.id, message: result.error.message });
            return;
          }
          setFollowedTags((current) => {
            const next = new Set(current);
            next.add(result.data.subscription.tag);
            return next;
          });
          if (result.data.warning !== null) {
            setFollowError({ postId: target.id, message: result.data.warning });
          }
        } catch {
          setFollowError({ postId: target.id, message: '关注失败' });
        } finally {
          setFollowPendingTag(null);
        }
      })();
    },
    [post]
  );

  // 02 §5.3 / T-23：D 键与信息栏按钮都走同一入队逻辑，结果与进度在信息栏展示
  const handleDownload = useCallback(
    (target: Post, force = false, variant?: DownloadVariant): void => {
      // DR-051：未指定格式时由设置页“批量默认格式”决定，键盘快捷键同样适用
      const source = downloadSource(target, variant ?? 'original');
      setDownloadError(null);
      void (async () => {
        try {
          const result = await window.booru.enqueueDownloads({
            site: target.site,
            posts: [target],
            ...(force ? { force: true } : {}),
            ...(variant !== undefined ? { variant } : {})
          });
          if (!result.ok) {
            setDownloadError({ postId: target.id, message: result.error.message });
            return;
          }
          const taskId = result.data.taskIds[0];
          if (taskId === undefined) {
            setDownloadError({
              postId: target.id,
              // 02 §7.4 / DR-037：md5 或同尺寸文件命中时被跳过，不走失败提示
              message: result.data.skipped > 0 ? '该图片已下载，已跳过' : '下载入队失败'
            });
            return;
          }
          setDownloadNotice({
            postId: target.id,
            taskId,
            status: 'queued',
            bytesDone: 0,
            bytesTotal: source.size,
            error: null
          });
        } catch {
          setDownloadError({ postId: target.id, message: '下载入队失败' });
        }
      })();
    },
    []
  );

  // 03 §7：只订阅当前图片的任务，避免切图时串状态
  useEffect(() => {
    return window.booru.onDownloadProgress((event) => {
      setDownloadNotice((current) => {
        if (current === null || current.taskId !== event.taskId) return current;
        return {
          postId: current.postId,
          taskId: event.taskId,
          status: event.status,
          bytesDone: event.bytesDone,
          bytesTotal: event.bytesTotal,
          error: event.error
        };
      });
      // DR-050：下载完成后当前图片立即切换为“打开所在文件夹”
      if (event.status === 'done' && event.site === currentSite && event.postId === currentPostId) {
        setDownloadedTask({ postId: event.postId, taskId: event.taskId });
      }
    });
  }, [currentSite, currentPostId]);

  const handleReveal = useCallback(
    (target: Post): void => {
      const taskId =
        downloadedTask !== null && downloadedTask.postId === target.id
          ? downloadedTask.taskId
          : null;
      if (taskId === null) return;
      setDownloadError(null);
      void (async () => {
        try {
          const result = await window.booru.revealDownload({ taskId });
          if (!result.ok) {
            setDownloadError({ postId: target.id, message: result.error.message });
          }
        } catch {
          setDownloadError({ postId: target.id, message: '无法打开下载文件夹' });
        }
      })();
    },
    [downloadedTask]
  );

  const handleRedownload = useCallback(
    (target: Post, variant?: DownloadVariant): void => {
      handleDownload(target, true, variant);
    },
    [handleDownload]
  );

  const handleDownloadVariant = useCallback(
    (target: Post, variant?: DownloadVariant): void => {
      handleDownload(target, false, variant);
    },
    [handleDownload]
  );

  const postCount = posts.length;
  const previousIndex = stepIndex(index, -1, postCount);
  const nextIndex = stepIndex(index, 1, postCount);

  // 打开时把焦点交给对话框，Esc/方向键才有稳定的作用域（02 §13）
  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      switch (event.key) {
        case 'Escape':
          event.preventDefault();
          onClose();
          break;
        case 'ArrowLeft': {
          event.preventDefault();
          const target = stepIndex(index, -1, postCount);
          if (target !== null) {
            setTransform(resetViewerTransform());
            onIndexChange(target);
          }
          break;
        }
        case 'ArrowRight': {
          event.preventDefault();
          const target = stepIndex(index, 1, postCount);
          if (target !== null) {
            setTransform(resetViewerTransform());
            onIndexChange(target);
          }
          break;
        }
        case ' ':
          event.preventDefault();
          setTransform(resetViewerTransform());
          break;
        case '+':
        case '=':
          event.preventDefault();
          setTransform((current) =>
            zoomAtPoint(current, stepZoom(current.zoom, 1), { x: 0, y: 0 }, { x: 0, y: 0 })
          );
          break;
        case '-':
          event.preventDefault();
          setTransform((current) =>
            zoomAtPoint(current, stepZoom(current.zoom, -1), { x: 0, y: 0 }, { x: 0, y: 0 })
          );
          break;
        case 'f':
        case 'F':
          if (post === undefined) break;
          event.preventDefault();
          onToggleFavorite(post);
          break;
        case 'd':
        case 'D':
          if (post === undefined) break;
          event.preventDefault();
          // DR-050：已下载的图片按“重新下载”处理，避免直接命中跳过
          handleDownload(post, downloadedTask !== null && downloadedTask.postId === post.id);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    downloadedTask,
    handleDownload,
    index,
    onClose,
    onIndexChange,
    onToggleFavorite,
    post,
    postCount
  ]);

  if (post === undefined) return null;

  const firstTag = post.tags[0]?.name ?? 'post';
  const sampleReady = sample.phase === 'ready' && sample.objectUrl !== null;
  const showLoader = !sampleReady;

  const isDownloaded = downloadedTask !== null && downloadedTask.postId === post.id;
  const activeDownload =
    downloadNotice !== null && downloadNotice.postId === post.id ? downloadNotice : null;
  const downloadRatio = activeDownload === null ? null : downloadProgressRatio(activeDownload);
  const downloadStatus =
    activeDownload === null ? null : downloadStatusLabel(activeDownload.status, downloadRatio);
  const downloadFailure =
    activeDownload?.status === 'failed'
      ? activeDownload.error
      : downloadError !== null && downloadError.postId === post.id
        ? downloadError.message
        : null;

  const handleSelectIndex = (target: number): void => {
    setTransform(resetViewerTransform());
    onIndexChange(target);
  };

  const handlePrev = (): void => {
    if (previousIndex === null) return;
    handleSelectIndex(previousIndex);
  };

  const handleNext = (): void => {
    if (nextIndex === null) return;
    handleSelectIndex(nextIndex);
  };

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>): void => {
    if (event.target === event.currentTarget) onClose();
  };

  /** DR-111：指针进入信息栏或队列及其外扩热区才显示，其余区域保持隐藏 */
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    const inInfoZone = isPointInExpandedRect(
      infoZoneRef.current,
      event.clientX,
      event.clientY,
      HOVER_ZONE_MARGIN
    );
    const inQueueZone =
      !inInfoZone &&
      isPointInExpandedRect(queueZoneRef.current, event.clientX, event.clientY, HOVER_ZONE_MARGIN);
    // DR-114：信息栏出现后右侧箭头会左移，需把箭头自身也算进热区，避免移向箭头时面板闪退
    const overNextButton = isPointInExpandedRect(
      nextButtonRef.current,
      event.clientX,
      event.clientY,
      0
    );
    setHovered(inInfoZone || inQueueZone || overNextButton);

    // DR-112：指针进入白卡上部分时显示返回按钮
    const overlayRect = event.currentTarget.getBoundingClientRect();
    setBackVisible(event.clientY - overlayRect.top <= TOP_BACK_ZONE);
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="图片详情"
      data-controls={hovered ? 'shown' : 'hidden'}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        setHovered(false);
        setBackVisible(false);
      }}
    >
      <div className={styles.dialog} ref={dialogRef} tabIndex={-1}>
        <div className={styles.body} onClick={handleOverlayClick}>
          <button
            type="button"
            className={styles.closeButton}
            aria-label="关闭详情"
            data-visible={backVisible ? 'true' : undefined}
            onClick={onClose}
          >
            <svg
              className={styles.closeIcon}
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <button
            type="button"
            className={styles.navButton}
            aria-label="上一张"
            disabled={previousIndex === null}
            onClick={handlePrev}
          >
            ‹
          </button>

          <ZoomLayer
            previewSrc={post.previewUrl === '' ? null : post.previewUrl}
            sampleSrc={sampleReady ? sample.objectUrl : null}
            originalSrc={null}
            alt={`${firstTag} #${post.id}`}
            transform={transform}
            onTransformChange={setTransform}
            onReset={() => {
              setTransform(resetViewerTransform());
            }}
          >
            {showLoader ? (
              <div className={styles.loadOverlay}>
                {sample.phase === 'error' ? (
                  <ImageLoadError
                    title="预览图加载失败"
                    message={sample.error?.message}
                    onRetry={sample.retry}
                  />
                ) : (
                  <ImageProgress
                    label="正在加载预览图"
                    loaded={sample.loaded}
                    total={sample.total}
                    showText={false}
                  />
                )}
              </div>
            ) : null}
          </ZoomLayer>

          <button
            type="button"
            className={styles.navButton}
            aria-label="下一张"
            ref={nextButtonRef}
            disabled={nextIndex === null}
            onClick={handleNext}
          >
            ›
          </button>

          <div ref={queueZoneRef} className={styles.queueSlot}>
            <DetailQueue posts={posts} index={index} onSelect={handleSelectIndex} />
          </div>

          <div ref={infoZoneRef} className={styles.infoSlot}>
            <DetailInfoPanel
              post={post}
              favorited={favorited}
              onToggleFavorite={onToggleFavorite}
              downloadStatus={downloadStatus}
              downloadRatio={downloadRatio}
              downloadFailure={downloadFailure}
              downloaded={isDownloaded}
              onDownload={handleDownloadVariant}
              onReveal={handleReveal}
              onRedownload={handleRedownload}
              onTagSearch={onTagSearch}
              onFollowTag={handleFollowTag}
              followedTags={followedTags}
              followPendingTag={followPendingTag}
              followError={
                followError !== null && followError.postId === post.id ? followError.message : null
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
