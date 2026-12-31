import { useImageSnapshot } from '@renderer/hooks/useImageSnapshot';
import {
  downloadProgressRatio,
  downloadSource,
  type DownloadStatus,
  downloadStatusLabel,
  type DownloadVariant,
  hasJpegVariant
} from '@shared/downloads';
import type { Post, TagType } from '@shared/models';
import {
  computeNavTargets,
  fitContentSize,
  formatFileSize,
  type NavButtonTarget,
  type NavTargetsResult,
  resetViewerTransform,
  stepIndex,
  stepZoom,
  type ViewerPoint,
  type ViewerRect,
  type ViewerTransform,
  zoomAtPoint
} from '@shared/viewer';
import type {
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement
} from 'react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { DETAIL_PORTAL_ID } from './AppShell';
import { createNavMotionController, type NavMotionController } from './detail-nav-motion';
import {
  createInkTransition,
  INK_CLOSE_DURATION_MS,
  INK_CLOSE_EASING,
  INK_OPEN_DURATION_MS,
  INK_OPEN_EASING
} from './detail-transition';
import { DetailInfoPanel } from './DetailInfoPanel';
import styles from './DetailOverlay.module.css';
import { DetailQueue } from './DetailQueue';
import { FavoriteButton, type ToggleFavorite } from './FavoriteButton';
import { ImageProgress } from './ImageProgress';
import { ProgressBar } from './ProgressBar';
import { ErrorIllustration } from './StateIllustration';
import { Button, IconButton } from './ui/Button';
import { Icon } from './ui/Icon';
import { ZoomLayer } from './ZoomLayer';

const IDLE_HIDE_DELAY_MS = 2500;
const BOTTOM_QUEUE_TRIGGER_PX = 90;
const BOTTOM_QUEUE_KEEP_PX = 128;
const QUEUE_HIDE_DELAY_MS = 180;

export interface DetailOverlayProps {
  source: HTMLButtonElement | undefined;
  posts: readonly Post[];
  index: number;
  /** T-21：当前图片是否已收藏，与已看状态独立 */
  favorited: boolean;
  onToggleFavorite: ToggleFavorite;
  onIndexChange(index: number): void;
  onClose(): void;
  onTagSearch?(name: string, type?: TagType): void;
  /** 可选：覆盖查看器缩略图 / 主图地址（下载页用于直接读取本地文件而不污染 Post 快照） */
  getPreviewUrl?(post: Post): string | null;
  getSampleUrl?(post: Post): string;
  /** 可选：主图加载失败回调（下载页用于同步源文件缺失状态） */
  onImageError?(post: Post): void;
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

function toRelativeRect(rect: DOMRect | null | undefined, origin: DOMRect): ViewerRect | null {
  if (rect === null || rect === undefined || rect.width <= 0 || rect.height <= 0) return null;
  return {
    left: rect.left - origin.left,
    top: rect.top - origin.top,
    right: rect.right - origin.left,
    bottom: rect.bottom - origin.top
  };
}

function mergeRects(a: ViewerRect | null, b: ViewerRect | null): ViewerRect | null {
  if (a === null) return b;
  if (b === null) return a;
  return {
    left: Math.min(a.left, b.left),
    top: Math.min(a.top, b.top),
    right: Math.max(a.right, b.right),
    bottom: Math.max(a.bottom, b.bottom)
  };
}

function ImageLoadError({ title, message, onRetry }: ImageLoadErrorProps): ReactElement {
  return (
    <div className={styles.loadError} role="alert">
      <ErrorIllustration kind="image-load" size="compact" />
      <p className={styles.loadErrorTitle}>{title}</p>
      {message !== undefined ? <p className={styles.loadErrorDetail}>{message}</p> : null}
      <Button size="sm" type="button" className={styles.retryButton} onClick={onRetry}>
        重试
      </Button>
    </div>
  );
}

/**
 * DR-134：沿入口图片墨水展开的详情页，保留全屏模糊背景。
 * 默认只显示大图与极简控件；右下角为高频操作舒适区；
 * 鼠标静止 2.5 秒后自动淡出顶部栏与翻页箭头（无面板/下载状态时一并淡出右下角坞），微动即唤醒。
 */
export function DetailOverlay({
  source,
  posts,
  index,
  favorited,
  onToggleFavorite,
  onIndexChange,
  onClose,
  onTagSearch,
  getPreviewUrl,
  getSampleUrl,
  onImageError
}: DetailOverlayProps): ReactElement | null {
  const post = posts[index];
  const currentSite = post?.site;
  const currentPostId = post?.id;
  /** DR-104：查看器只加载预览图，原图仅在下载时获取；下载页可通过 getSampleUrl 直读本地原文件 */
  const displaySampleUrl =
    post === undefined ? '' : getSampleUrl !== undefined ? getSampleUrl(post) : post.sampleUrl;
  const displayPreviewUrl =
    post === undefined
      ? null
      : getPreviewUrl !== undefined
        ? getPreviewUrl(post)
        : post.previewUrl === ''
          ? null
          : post.previewUrl;
  const sample = useImageSnapshot(displaySampleUrl);
  const [transform, setTransform] = useState<ViewerTransform>(resetViewerTransform);
  const [infoOpen, setInfoOpen] = useState(false);
  const [queuePinned, setQueuePinned] = useState(false);
  const [queueHover, setQueueHover] = useState(false);
  const [variantMenuPostId, setVariantMenuPostId] = useState<number | null>(null);
  const [chromeIdle, setChromeIdle] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<DownloadNotice | null>(null);
  const [downloadError, setDownloadError] = useState<{ postId: number; message: string } | null>(
    null
  );
  /** DR-050：当前图片已完成的任务，存在时右下角展示打开文件夹与重新下载 */
  const [downloadedTask, setDownloadedTask] = useState<{
    postId: number;
    taskId: string;
  } | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const sourceRef = useRef<HTMLButtonElement | undefined>(source);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const topBarRef = useRef<HTMLDivElement | null>(null);
  const queueSlotRef = useRef<HTMLDivElement | null>(null);
  const infoPanelRef = useRef<HTMLElement | null>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);
  const dockNoticeRef = useRef<HTMLDivElement | null>(null);
  const dockToolbarRef = useRef<HTMLDivElement | null>(null);
  const imageRectGetterRef = useRef<(() => DOMRect | null) | null>(null);
  const navTrailCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevButtonRef = useRef<HTMLButtonElement | null>(null);
  const prevSurfaceRef = useRef<HTMLSpanElement | null>(null);
  const prevIconRef = useRef<HTMLSpanElement | null>(null);
  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const nextSurfaceRef = useRef<HTMLSpanElement | null>(null);
  const nextIconRef = useRef<HTMLSpanElement | null>(null);
  const navMotionRef = useRef<NavMotionController | null>(null);
  const navPointerRef = useRef<ViewerPoint | null>(null);
  const animationRef = useRef<Animation | null>(null);
  const backdropAnimationRef = useRef<Animation | null>(null);
  const closingRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);
  const queueHideTimerRef = useRef<number | null>(null);
  const pointerInChromeRef = useRef(false);
  const pointerInQueueRef = useRef(false);
  const queueHoverRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const pointerMoveRafRef = useRef<number | null>(null);
  const navBoundsCacheRef = useRef<{
    bodyRect: DOMRect;
    viewport: { width: number; height: number };
    imageRect: ViewerRect;
    topBarRect: ViewerRect | null;
    infoRect: ViewerRect | null;
    dockRect: ViewerRect | null;
    queueRect: ViewerRect | null;
    windowControlsRect: ViewerRect | null;
  } | null>(null);
  const navPointerHandledRef = useRef(false);
  const hoveredNavSideRef = useRef<'previous' | 'next' | null>(null);
  const lockedNavTargetRef = useRef<{
    side: 'previous' | 'next';
    target: NavButtonTarget;
  } | null>(null);
  const lastNavTargetsRef = useRef<NavTargetsResult | null>(null);
  const imageDraggingRef = useRef(false);

  const variantsOpen = post !== undefined && variantMenuPostId === post.id;
  const postCount = posts.length;
  const previousIndex = stepIndex(index, -1, postCount);
  const nextIndex = stepIndex(index, 1, postCount);
  const queueVisible = posts.length > 0 && (queuePinned || (queueHover && !chromeIdle));

  const navContextRef = useRef({
    postWidth: post?.width ?? 0,
    postHeight: post?.height ?? 0,
    canPrev: previousIndex !== null,
    canNext: nextIndex !== null,
    infoOpen,
    queueVisible
  });

  const measureNavBounds = useCallback((): void => {
    const body = bodyRef.current;
    if (body === null) {
      navBoundsCacheRef.current = null;
      return;
    }

    const bodyRect = body.getBoundingClientRect();
    if (bodyRect.width <= 0 || bodyRect.height <= 0) {
      navBoundsCacheRef.current = null;
      return;
    }

    const ctx = navContextRef.current;
    const viewport = { width: bodyRect.width, height: bodyRect.height };

    const rawImageRect = toRelativeRect(imageRectGetterRef.current?.(), bodyRect);
    let imageRect: ViewerRect;
    if (rawImageRect !== null) {
      imageRect = rawImageRect;
    } else {
      const fitted = fitContentSize({ width: ctx.postWidth, height: ctx.postHeight }, viewport);
      imageRect =
        fitted.width > 0 && fitted.height > 0
          ? {
              left: (viewport.width - fitted.width) / 2,
              top: (viewport.height - fitted.height) / 2,
              right: (viewport.width + fitted.width) / 2,
              bottom: (viewport.height + fitted.height) / 2
            }
          : { left: 0, top: 0, right: viewport.width, bottom: viewport.height };
    }

    const topBarRect = toRelativeRect(topBarRef.current?.getBoundingClientRect(), bodyRect);
    const infoRect = ctx.infoOpen
      ? toRelativeRect(infoPanelRef.current?.getBoundingClientRect(), bodyRect)
      : null;
    const toolbarRect = toRelativeRect(dockToolbarRef.current?.getBoundingClientRect(), bodyRect);
    const noticeRect = toRelativeRect(dockNoticeRef.current?.getBoundingClientRect(), bodyRect);
    const dockRect = mergeRects(toolbarRect, noticeRect);
    const queueRect = ctx.queueVisible
      ? toRelativeRect(queueSlotRef.current?.firstElementChild?.getBoundingClientRect(), bodyRect)
      : null;
    const wcElement = document.querySelector<HTMLElement>('[data-window-controls="true"]');
    const windowControlsRect = toRelativeRect(wcElement?.getBoundingClientRect(), bodyRect);

    navBoundsCacheRef.current = {
      bodyRect,
      viewport,
      imageRect,
      topBarRect,
      infoRect,
      dockRect,
      queueRect,
      windowControlsRect
    };
  }, []);

  const lockNavButton = useCallback((preferredSide?: 'previous' | 'next'): void => {
    const side = preferredSide ?? hoveredNavSideRef.current;
    if (side === null) return;
    const target = lastNavTargetsRef.current?.[side];
    if (target === undefined) return;
    lockedNavTargetRef.current = { side, target };
  }, []);

  const syncNavTargets = useCallback(
    (snap = false, remeasure = false): void => {
      const controller = navMotionRef.current;
      if (controller === null) return;

      if (remeasure || navBoundsCacheRef.current === null) {
        measureNavBounds();
      }
      const bounds = navBoundsCacheRef.current;
      if (bounds === null) return;

      const ctx = navContextRef.current;
      const computed = computeNavTargets({
        viewport: bounds.viewport,
        imageRect: bounds.imageRect,
        infoRect: bounds.infoRect,
        topBarRect: bounds.topBarRect,
        dockRect: bounds.dockRect,
        queueRect: bounds.queueRect,
        windowControlsRect: bounds.windowControlsRect,
        pointer: navPointerRef.current,
        canPrev: ctx.canPrev,
        canNext: ctx.canNext
      });

      const locked = lockedNavTargetRef.current;
      const targets: NavTargetsResult =
        locked === null
          ? computed
          : locked.side === 'previous'
            ? { previous: locked.target, next: computed.next }
            : { previous: computed.previous, next: locked.target };

      lastNavTargetsRef.current = targets;
      controller.setTargets(targets, { snap });
    },
    [measureNavBounds]
  );

  const handleDragStateChange = useCallback((dragging: boolean): void => {
    imageDraggingRef.current = dragging;
    const overlay = overlayRef.current;
    if (dragging) {
      if (overlay !== null) overlay.dataset['dragging'] = 'true';
      navPointerRef.current = null;
      lockedNavTargetRef.current = null;
      if (pointerMoveRafRef.current !== null) {
        window.cancelAnimationFrame(pointerMoveRafRef.current);
        pointerMoveRafRef.current = null;
      }
    } else if (overlay !== null) {
      delete overlay.dataset['dragging'];
    }
  }, []);

  const clearIdleTimer = useCallback((): void => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const scheduleIdleTimer = useCallback((): void => {
    clearIdleTimer();
    if (variantsOpen || pointerInChromeRef.current) return;
    idleTimerRef.current = window.setTimeout(() => {
      idleTimerRef.current = null;
      if (!pointerInChromeRef.current) {
        setChromeIdle(true);
      }
    }, IDLE_HIDE_DELAY_MS);
  }, [clearIdleTimer, variantsOpen]);

  const wakeChrome = useCallback((): void => {
    setChromeIdle(false);
    scheduleIdleTimer();
  }, [scheduleIdleTimer]);

  useEffect(() => {
    scheduleIdleTimer();
    return clearIdleTimer;
  }, [clearIdleTimer, scheduleIdleTimer]);

  const clearQueueHideTimer = useCallback((): void => {
    if (queueHideTimerRef.current !== null) {
      window.clearTimeout(queueHideTimerRef.current);
      queueHideTimerRef.current = null;
    }
  }, []);

  const showQueueHover = useCallback((): void => {
    clearQueueHideTimer();
    if (!queueHoverRef.current) {
      queueHoverRef.current = true;
      setQueueHover(true);
    }
  }, [clearQueueHideTimer]);

  const scheduleQueueHide = useCallback((): void => {
    if (queueHideTimerRef.current !== null) return;
    queueHideTimerRef.current = window.setTimeout(() => {
      queueHideTimerRef.current = null;
      if (!pointerInQueueRef.current) {
        queueHoverRef.current = false;
        setQueueHover(false);
      }
    }, QUEUE_HIDE_DELAY_MS);
  }, []);

  useEffect(() => clearQueueHideTimer, [clearQueueHideTimer]);

  const handleChromePointerEnter = useCallback((): void => {
    pointerInChromeRef.current = true;
    clearIdleTimer();
    setChromeIdle(false);
  }, [clearIdleTimer]);

  const handleChromePointerLeave = useCallback((): void => {
    pointerInChromeRef.current = false;
    scheduleIdleTimer();
  }, [scheduleIdleTimer]);

  const handleNavPointerEnter = useCallback(
    (side: 'previous' | 'next'): void => {
      hoveredNavSideRef.current = side;
      handleChromePointerEnter();
    },
    [handleChromePointerEnter]
  );

  const handleNavPointerLeave = useCallback(
    (side: 'previous' | 'next'): void => {
      // 翻页后按钮可能变为禁用态并触发无位移的 pointerleave，锁定态仅在鼠标移动时解除
      if (hoveredNavSideRef.current === side) {
        hoveredNavSideRef.current = null;
      }
      handleChromePointerLeave();
    },
    [handleChromePointerLeave]
  );

  const handleQueuePointerEnter = useCallback((): void => {
    pointerInQueueRef.current = true;
    handleChromePointerEnter();
    showQueueHover();
  }, [handleChromePointerEnter, showQueueHover]);

  const handleQueuePointerLeave = useCallback((): void => {
    pointerInQueueRef.current = false;
    handleChromePointerLeave();
  }, [handleChromePointerLeave]);

  const handleOverlayPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      const last = lastPointerRef.current;
      if (last !== null && last.x === event.clientX && last.y === event.clientY) return;
      lastPointerRef.current = { x: event.clientX, y: event.clientY };

      // 图片拖动期间跳过浮层几何测量与尾迹更新，避免每帧触发主线程重排
      if (imageDraggingRef.current || event.buttons !== 0 || closingRef.current) {
        return;
      }

      wakeChrome();
      lockedNavTargetRef.current = null;

      if (navBoundsCacheRef.current === null) {
        measureNavBounds();
      }
      const cached = navBoundsCacheRef.current;
      if (cached !== null) {
        navPointerRef.current = {
          x: event.clientX - cached.bodyRect.left,
          y: event.clientY - cached.bodyRect.top
        };
        if (pointerMoveRafRef.current === null) {
          pointerMoveRafRef.current = window.requestAnimationFrame(() => {
            pointerMoveRafRef.current = null;
            if (!imageDraggingRef.current && !closingRef.current) {
              syncNavTargets(false, false);
            }
          });
        }

        const fromBottom = cached.bodyRect.bottom - event.clientY;
        const dockRect = cached.dockRect;
        const localX = event.clientX - cached.bodyRect.left;
        const localY = event.clientY - cached.bodyRect.top;
        const nearDock =
          dockRect !== null &&
          localX >= dockRect.left - 12 &&
          localX <= dockRect.right + 12 &&
          localY >= dockRect.top - 12 &&
          localY <= dockRect.bottom + 12;
        const threshold = queueHoverRef.current ? BOTTOM_QUEUE_KEEP_PX : BOTTOM_QUEUE_TRIGGER_PX;

        if (pointerInQueueRef.current || (!nearDock && fromBottom <= threshold)) {
          showQueueHover();
        } else if (queueHoverRef.current) {
          scheduleQueueHide();
        }
      }
    },
    [measureNavBounds, scheduleQueueHide, showQueueHover, syncNavTargets, wakeChrome]
  );

  const handleOverlayPointerLeave = useCallback((): void => {
    navPointerRef.current = null;
    hoveredNavSideRef.current = null;
    lockedNavTargetRef.current = null;
    pointerInChromeRef.current = false;
    if (pointerMoveRafRef.current !== null) {
      window.cancelAnimationFrame(pointerMoveRafRef.current);
      pointerMoveRafRef.current = null;
    }
    syncNavTargets(false, false);
    if (!pointerInQueueRef.current && queueHoverRef.current) {
      scheduleQueueHide();
    }
  }, [scheduleQueueHide, syncNavTargets]);

  useLayoutEffect(() => {
    sourceRef.current = source;
  }, [source]);

  // 入场墨水展开仅在查看器挂载时执行一次，避免切图或父级重渲染重新触发开合动画
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) return;
    document.documentElement.dataset['detailOpen'] = 'true';
    const backdrop = backdropRef.current;
    const transition = createInkTransition(dialog, sourceRef.current);
    if (transition !== null) {
      const dialogAnim = dialog.animate(transition.dialogOpen, {
        duration: INK_OPEN_DURATION_MS,
        easing: INK_OPEN_EASING,
        fill: 'backwards'
      });
      animationRef.current = dialogAnim;
      void dialogAnim.finished.then(
        () => {
          if (animationRef.current === dialogAnim) {
            dialogAnim.cancel();
            animationRef.current = null;
          }
        },
        () => undefined
      );
      if (backdrop !== null) {
        const backdropAnim = backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: INK_OPEN_DURATION_MS,
          easing: INK_OPEN_EASING,
          fill: 'backwards'
        });
        backdropAnimationRef.current = backdropAnim;
        void backdropAnim.finished.then(
          () => {
            if (backdropAnimationRef.current === backdropAnim) {
              backdropAnim.cancel();
              backdropAnimationRef.current = null;
            }
          },
          () => undefined
        );
      }
    }
    dialog.focus({ preventScroll: true });
    return () => {
      delete document.documentElement.dataset['detailOpen'];
      animationRef.current?.cancel();
      animationRef.current = null;
      backdropAnimationRef.current?.cancel();
      backdropAnimationRef.current = null;
    };
  }, []);

  const requestClose = useCallback((): void => {
    if (closingRef.current) return;
    closingRef.current = true;
    clearIdleTimer();
    clearQueueHideTimer();
    const entrySource = sourceRef.current;
    const finish = (): void => {
      onClose();
      entrySource?.focus({ preventScroll: true });
    };
    const dialog = dialogRef.current;
    if (dialog === null) {
      delete document.documentElement.dataset['detailOpen'];
      return finish();
    }
    const transition = createInkTransition(dialog, entrySource);
    if (transition === null) {
      delete document.documentElement.dataset['detailOpen'];
      return finish();
    }

    const backdrop = backdropRef.current;
    const openRunning = animationRef.current?.playState === 'running';
    let exitFrames = transition.dialogClose;
    let backdropFrom = '1';
    if (openRunning) {
      const style = getComputedStyle(dialog);
      const start = transition.dialogOpen[0];
      if (style.clipPath !== 'none' && start !== undefined) {
        exitFrames = [
          { clipPath: style.clipPath, opacity: style.opacity },
          { clipPath: start.clipPath, opacity: 0 }
        ];
      }
      if (backdrop !== null) {
        backdropFrom = getComputedStyle(backdrop).opacity;
      }
    }

    animationRef.current?.cancel();
    backdropAnimationRef.current?.cancel();

    delete document.documentElement.dataset['detailOpen'];
    if (backdrop !== null) {
      backdropAnimationRef.current = backdrop.animate([{ opacity: backdropFrom }, { opacity: 0 }], {
        duration: INK_CLOSE_DURATION_MS,
        easing: INK_CLOSE_EASING,
        fill: 'forwards'
      });
    }
    dialog.dataset['closing'] = 'true';
    const animation = dialog.animate(exitFrames, {
      duration: INK_CLOSE_DURATION_MS,
      easing: INK_CLOSE_EASING,
      fill: 'forwards'
    });
    animationRef.current = animation;
    void animation.finished.then(finish, () => undefined);
  }, [clearIdleTimer, clearQueueHideTimer, onClose]);

  // 下载格式二级菜单：点击外部或按 Esc 优先收起菜单
  useEffect(() => {
    if (!variantsOpen) return;
    const handlePointerDown = (event: PointerEvent): void => {
      if (!dockRef.current?.contains(event.target as Node)) {
        setVariantMenuPostId(null);
      }
    };
    const handleEsc = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      setVariantMenuPostId(null);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleEsc, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleEsc, true);
    };
  }, [variantsOpen]);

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

  // 02 §5.3 / T-23：D 键与右下角按钮共用同一入队逻辑，进度与结果在右下角提示
  const handleDownload = useCallback(
    (target: Post, force = false, variant?: DownloadVariant): void => {
      // DR-051：未指定格式时由设置页“批量默认格式”决定，键盘快捷键同样适用
      const targetSource = downloadSource(target, variant ?? 'original');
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
            bytesTotal: targetSource.size,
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

  useLayoutEffect(() => {
    const controller = createNavMotionController();
    navMotionRef.current = controller;
    controller.setTrailCanvas(navTrailCanvasRef.current);
    controller.setElements('previous', {
      button: prevButtonRef.current,
      surface: prevSurfaceRef.current,
      icon: prevIconRef.current
    });
    controller.setElements('next', {
      button: nextButtonRef.current,
      surface: nextSurfaceRef.current,
      icon: nextIconRef.current
    });
    syncNavTargets(true, true);

    const body = bodyRef.current;
    const observer =
      typeof ResizeObserver !== 'undefined' && body !== null
        ? new ResizeObserver(() => {
            lockedNavTargetRef.current = null;
            controller.resizeTrail();
            syncNavTargets(false, true);
          })
        : null;
    if (observer !== null && body !== null) {
      observer.observe(body);
    }
    const handleResize = (): void => {
      lockedNavTargetRef.current = null;
      controller.resizeTrail();
      syncNavTargets(false, true);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (pointerMoveRafRef.current !== null) {
        window.cancelAnimationFrame(pointerMoveRafRef.current);
        pointerMoveRafRef.current = null;
      }
      observer?.disconnect();
      controller.destroy();
      navMotionRef.current = null;
      navBoundsCacheRef.current = null;
    };
  }, [syncNavTargets]);

  useLayoutEffect(() => {
    navContextRef.current = {
      postWidth: post?.width ?? 0,
      postHeight: post?.height ?? 0,
      canPrev: previousIndex !== null,
      canNext: nextIndex !== null,
      infoOpen,
      queueVisible
    };
    const controller = navMotionRef.current;
    if (controller === null) return;
    controller.setElements('previous', {
      button: prevButtonRef.current,
      surface: prevSurfaceRef.current,
      icon: prevIconRef.current
    });
    controller.setElements('next', {
      button: nextButtonRef.current,
      surface: nextSurfaceRef.current,
      icon: nextIconRef.current
    });
    syncNavTargets(false, true);
  }, [
    currentPostId,
    post?.width,
    post?.height,
    transform,
    infoOpen,
    queueVisible,
    previousIndex,
    nextIndex,
    sample.phase,
    syncNavTargets
  ]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const dialog = dialogRef.current;
      if (
        dialog === null ||
        dialog.getClientRects().length === 0 ||
        (document.activeElement !== document.body && !dialog.contains(document.activeElement)) ||
        event.defaultPrevented ||
        closingRef.current
      )
        return;

      wakeChrome();

      if (event.key === 'Tab') {
        const controls = Array.from(
          dialog.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')
        ).filter((control) => control.tabIndex >= 0 && control.getClientRects().length > 0);
        const first = controls[0];
        const last = controls.at(-1);
        if (
          document.activeElement === document.body ||
          (event.shiftKey
            ? document.activeElement === first || document.activeElement === dialog
            : document.activeElement === last)
        ) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
        return;
      }

      const hasModifier = event.ctrlKey || event.metaKey || event.altKey;

      switch (event.key) {
        case 'Escape':
          event.preventDefault();
          requestClose();
          break;
        case 'ArrowLeft': {
          event.preventDefault();
          const target = stepIndex(index, -1, postCount);
          if (target !== null) {
            lockNavButton();
            setTransform(resetViewerTransform());
            onIndexChange(target);
          }
          break;
        }
        case 'ArrowRight': {
          event.preventDefault();
          const target = stepIndex(index, 1, postCount);
          if (target !== null) {
            lockNavButton();
            setTransform(resetViewerTransform());
            onIndexChange(target);
          }
          break;
        }
        case ' ':
          if (event.target instanceof HTMLButtonElement) break;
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
          if (hasModifier || post === undefined) break;
          event.preventDefault();
          void onToggleFavorite(post);
          break;
        case 'd':
        case 'D':
          if (hasModifier || post === undefined) break;
          event.preventDefault();
          // DR-050：已下载的图片按“重新下载”处理，避免直接命中跳过
          handleDownload(post, downloadedTask !== null && downloadedTask.postId === post.id);
          break;
        case 'i':
        case 'I':
          if (hasModifier) break;
          event.preventDefault();
          setInfoOpen((current) => !current);
          break;
        case 'q':
        case 'Q':
          if (hasModifier) break;
          event.preventDefault();
          setQueuePinned((current) => !current);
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
    lockNavButton,
    onIndexChange,
    onToggleFavorite,
    post,
    postCount,
    requestClose,
    wakeChrome
  ]);

  if (post === undefined) return null;

  const firstTag = post.tags[0]?.name ?? 'post';
  const sampleReady = sample.phase === 'ready' && sample.objectUrl !== null;
  const showLoader = !sampleReady;

  const isDownloaded = downloadedTask !== null && downloadedTask.postId === post.id;
  const hasVariants = hasJpegVariant(post);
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
  const hasDownloadFeedback = downloadStatus !== null || downloadFailure !== null;

  const isZoomed = transform.zoom > 1.001;
  const hideDockOnIdle =
    chromeIdle && !infoOpen && !queuePinned && !variantsOpen && !hasDownloadFeedback;

  const handleSelectIndex = (target: number, lockedSide?: 'previous' | 'next'): void => {
    lockNavButton(lockedSide);
    setTransform(resetViewerTransform());
    setVariantMenuPostId(null);
    onIndexChange(target);
  };

  const handleNavPointerDown = (
    direction: 'previous' | 'next',
    event: ReactPointerEvent<HTMLButtonElement>
  ): void => {
    const targetIndex = direction === 'previous' ? previousIndex : nextIndex;
    if (event.button !== 0 || closingRef.current || variantsOpen || targetIndex === null) {
      return;
    }
    event.stopPropagation();
    wakeChrome();
    navPointerHandledRef.current = true;
    handleSelectIndex(targetIndex, direction);
  };

  const handleNavClick = (
    direction: 'previous' | 'next',
    event: ReactMouseEvent<HTMLButtonElement>
  ): void => {
    if (event.detail !== 0 && navPointerHandledRef.current) {
      navPointerHandledRef.current = false;
      return;
    }
    const targetIndex = direction === 'previous' ? previousIndex : nextIndex;
    if (closingRef.current || variantsOpen || targetIndex === null) return;
    handleSelectIndex(targetIndex, event.detail === 0 ? undefined : direction);
  };

  /**
   * 空白留白区按下左键即刻翻页，复用 computeNavTargets 的同一套几何规则，
   * 避免磁吸追随按钮仍在飞行、淡出唤醒瞬态或移动中丢弃 click 导致快速点击不灵敏。
   */
  const handleBodyPointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (
      event.button !== 0 ||
      closingRef.current ||
      variantsOpen ||
      isZoomed ||
      imageDraggingRef.current
    ) {
      return;
    }
    const target = event.target instanceof Element ? event.target : null;
    if (
      target === null ||
      topBarRef.current?.contains(target) === true ||
      dockRef.current?.contains(target) === true ||
      queueSlotRef.current?.contains(target) === true ||
      prevButtonRef.current?.contains(target) === true ||
      nextButtonRef.current?.contains(target) === true ||
      target.closest('button, a, input, textarea, select, [role="alert"], [role="menu"]') !== null
    ) {
      return;
    }

    measureNavBounds();
    const bounds = navBoundsCacheRef.current;
    if (bounds === null) return;

    const pointer = {
      x: event.clientX - bounds.bodyRect.left,
      y: event.clientY - bounds.bodyRect.top
    };
    const targets = computeNavTargets({
      viewport: bounds.viewport,
      imageRect: bounds.imageRect,
      infoRect: bounds.infoRect,
      topBarRect: bounds.topBarRect,
      dockRect: bounds.dockRect,
      queueRect: bounds.queueRect,
      windowControlsRect: bounds.windowControlsRect,
      pointer,
      canPrev: previousIndex !== null,
      canNext: nextIndex !== null
    });

    const direction = targets.previous.following
      ? 'previous'
      : targets.next.following
        ? 'next'
        : null;
    if (direction === null) return;

    const targetIndex = direction === 'previous' ? previousIndex : nextIndex;
    if (targetIndex === null) return;

    event.preventDefault();
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
    navPointerRef.current = pointer;
    if (pointerMoveRafRef.current !== null) {
      window.cancelAnimationFrame(pointerMoveRafRef.current);
      pointerMoveRafRef.current = null;
    }
    lastNavTargetsRef.current = targets;
    lockNavButton(direction);
    syncNavTargets(false, false);
    handleSelectIndex(targetIndex, direction);
  };

  const selectVariant = (variant: DownloadVariant): void => {
    setVariantMenuPostId(null);
    handleDownload(post, isDownloaded, variant);
  };

  const overlay = (
    <div
      ref={overlayRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="图片详情"
      data-info={infoOpen ? 'true' : undefined}
      data-queue={queueVisible ? 'true' : undefined}
      data-idle={chromeIdle ? 'true' : undefined}
      data-dock-idle={hideDockOnIdle ? 'true' : undefined}
      onPointerMove={handleOverlayPointerMove}
      onPointerLeave={handleOverlayPointerLeave}
      onPointerDown={wakeChrome}
      onWheel={wakeChrome}
      onFocusCapture={wakeChrome}
    >
      <div className={styles.backdrop} ref={backdropRef} aria-hidden="true" />
      <div className={styles.dialog} ref={dialogRef} tabIndex={-1}>
        <div className={styles.body} ref={bodyRef} onPointerDown={handleBodyPointerDown}>
          {/* 顶部极简退出与状态胶囊（静止 2.5s 自动淡出） */}
          <div
            ref={topBarRef}
            className={styles.topBar}
            role="group"
            aria-label="详情导航"
            onPointerEnter={handleChromePointerEnter}
            onPointerLeave={handleChromePointerLeave}
          >
            <Button
              className={styles.backButton}
              variant="ghost"
              title="退出详情 (Esc)"
              onClick={requestClose}
            >
              <Icon name="back" />
              返回
            </Button>
            <span className={styles.topDivider} aria-hidden="true" />
            <span className={styles.counter} aria-label={`第 ${index + 1} 张，共 ${postCount} 张`}>
              {index + 1} / {postCount}
            </span>
            {isZoomed ? (
              <>
                <span className={styles.topDivider} aria-hidden="true" />
                <button
                  type="button"
                  className={styles.zoomBadge}
                  title="点击还原默认大小 (Space)"
                  onClick={() => setTransform(resetViewerTransform())}
                >
                  {Math.round(transform.zoom * 100)}%
                </button>
              </>
            ) : null}
          </div>

          {/* 翻页按钮移动流光轨迹画布 */}
          <canvas ref={navTrailCanvasRef} className={styles.navTrailCanvas} aria-hidden="true" />

          {/* 左侧翻页（默认居中在图片与边界之间，光标进入左侧留白区后磁吸追随） */}
          <button
            ref={prevButtonRef}
            type="button"
            className={styles.navButton}
            data-direction="previous"
            data-following="false"
            aria-label="上一张"
            disabled={previousIndex === null}
            onPointerDown={(event) => handleNavPointerDown('previous', event)}
            onClick={(event) => handleNavClick('previous', event)}
            onPointerEnter={() => handleNavPointerEnter('previous')}
            onPointerLeave={() => handleNavPointerLeave('previous')}
          >
            <span ref={prevSurfaceRef} className={styles.navButtonSurface} aria-hidden="true" />
            <span ref={prevIconRef} className={styles.navButtonIcon} aria-hidden="true">
              <Icon name="left" />
            </span>
          </button>

          <ZoomLayer
            previewSrc={displayPreviewUrl}
            sampleSrc={sample.phase !== 'error' ? sample.objectUrl : null}
            originalSrc={null}
            contentSize={{ width: post.width, height: post.height }}
            alt={`${firstTag} #${post.id}`}
            transform={transform}
            onTransformChange={setTransform}
            onReset={() => {
              setTransform(resetViewerTransform());
            }}
            imageRectGetterRef={imageRectGetterRef}
            onImageLoad={() => {
              sample.markReady();
              syncNavTargets(false, true);
            }}
            onImageError={() => {
              sample.markError();
              onImageError?.(post);
            }}
            onDragStateChange={handleDragStateChange}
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

          {/* 右侧翻页（默认居中在图片与边界/信息面板之间，光标进入右侧留白区后磁吸追随） */}
          <button
            ref={nextButtonRef}
            type="button"
            className={styles.navButton}
            data-direction="next"
            data-following="false"
            aria-label="下一张"
            disabled={nextIndex === null}
            onPointerDown={(event) => handleNavPointerDown('next', event)}
            onClick={(event) => handleNavClick('next', event)}
            onPointerEnter={() => handleNavPointerEnter('next')}
            onPointerLeave={() => handleNavPointerLeave('next')}
          >
            <span ref={nextSurfaceRef} className={styles.navButtonSurface} aria-hidden="true" />
            <span ref={nextIconRef} className={styles.navButtonIcon} aria-hidden="true">
              <Icon name="right" />
            </span>
          </button>

          {/* 底部悬浮胶片队列：光标靠近底部浮出或由 Q 键固定，直接浮在图片上方 */}
          <div
            ref={queueSlotRef}
            className={styles.queueSlot}
            data-open={queueVisible ? 'true' : 'false'}
            onPointerEnter={handleQueuePointerEnter}
            onPointerLeave={handleQueuePointerLeave}
          >
            <DetailQueue
              posts={posts}
              index={index}
              visible={queueVisible}
              getPreviewUrl={getPreviewUrl}
              onSelect={handleSelectIndex}
            />
          </div>

          {/* 右下角舒适区栈：自适应信息卡片 + 下载状态 + 操作坞 */}
          <div
            ref={dockRef}
            className={styles.dockSlot}
            onPointerEnter={handleChromePointerEnter}
            onPointerLeave={handleChromePointerLeave}
          >
            <DetailInfoPanel
              expanded={infoOpen}
              post={post}
              panelRef={infoPanelRef}
              onTagSearch={onTagSearch}
            />

            {hasDownloadFeedback ? (
              <div
                ref={dockNoticeRef}
                className={styles.dockNotice}
                role={downloadFailure !== null ? 'alert' : 'status'}
              >
                {downloadFailure !== null ? (
                  <p className={styles.dockError}>{downloadFailure}</p>
                ) : (
                  <>
                    <p className={styles.dockStatus}>{downloadStatus}</p>
                    {activeDownload !== null && activeDownload.status !== 'done' ? (
                      <ProgressBar ratio={downloadRatio} label="当前图片下载进度" />
                    ) : null}
                  </>
                )}
              </div>
            ) : null}

            <div ref={dockToolbarRef} className={styles.dock} role="toolbar" aria-label="图片操作">
              <FavoriteButton
                key={`${post.site}:${post.id}`}
                className={styles.dockIconButton}
                variant="ghost"
                post={post}
                favorited={favorited}
                onToggleFavorite={onToggleFavorite}
              />

              {isDownloaded ? (
                <div className={styles.downloadGroup}>
                  <Button
                    className={styles.dockPrimaryButton}
                    variant="ghost"
                    aria-label="打开所在文件夹"
                    title="打开所在文件夹"
                    onClick={() => handleReveal(post)}
                  >
                    <Icon name="folder" />
                    打开
                  </Button>
                  <div className={styles.downloadMenu}>
                    <IconButton
                      className={styles.dockIconButton}
                      variant="ghost"
                      aria-label="重新下载"
                      title={hasVariants ? '选择格式重新下载' : '重新下载 (D)'}
                      aria-haspopup={hasVariants ? 'menu' : undefined}
                      aria-expanded={hasVariants ? variantsOpen : undefined}
                      onClick={() => {
                        if (hasVariants) {
                          setVariantMenuPostId(variantsOpen ? null : post.id);
                        } else {
                          handleDownload(post, true);
                        }
                      }}
                    >
                      <Icon name="refresh" />
                    </IconButton>
                    {hasVariants && variantsOpen ? (
                      <div className={styles.downloadVariantMenu} role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          className={styles.variantItem}
                          onClick={() => selectVariant('original')}
                        >
                          <span>重下原图</span>
                          <span className={styles.variantSize}>
                            {formatFileSize(post.fileSize)}
                          </span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className={styles.variantItem}
                          onClick={() => selectVariant('jpeg')}
                        >
                          <span>重下 JPG</span>
                          <span className={styles.variantSize}>
                            {formatFileSize(post.jpegFileSize ?? 0)}
                          </span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : hasVariants ? (
                <div className={styles.downloadMenu}>
                  <Button
                    className={styles.dockPrimaryButton}
                    variant="ghost"
                    aria-label="下载"
                    title="选择下载格式 (D)"
                    aria-haspopup="menu"
                    aria-expanded={variantsOpen}
                    onClick={() => setVariantMenuPostId(variantsOpen ? null : post.id)}
                  >
                    <Icon name="download" />
                    下载
                    <Icon name="down" />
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
                  className={styles.dockPrimaryButton}
                  variant="ghost"
                  aria-label="下载"
                  title="下载原图 (D)"
                  onClick={() => handleDownload(post)}
                >
                  <Icon name="download" />
                  下载
                </Button>
              )}

              <span className={styles.dockDivider} aria-hidden="true" />

              <IconButton
                className={styles.dockIconButton}
                variant="ghost"
                aria-label="图片信息"
                title="图片信息 (I)"
                aria-pressed={infoOpen}
                aria-expanded={infoOpen}
                onClick={() => setInfoOpen((current) => !current)}
              >
                <Icon name="info" />
              </IconButton>

              <IconButton
                className={styles.dockIconButton}
                variant="ghost"
                aria-label="固定缩略图队列"
                title={queuePinned ? '取消固定队列 (Q)' : '固定缩略图队列 (Q)'}
                aria-pressed={queuePinned}
                aria-expanded={queueVisible}
                onClick={() => setQueuePinned((current) => !current)}
              >
                <Icon name="queue" />
              </IconButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const portalTarget =
    typeof document !== 'undefined'
      ? (document.getElementById(DETAIL_PORTAL_ID) ?? document.body)
      : null;
  return portalTarget === null ? overlay : createPortal(overlay, portalTarget);
}
