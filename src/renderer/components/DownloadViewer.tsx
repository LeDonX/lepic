import {
  downloadFileExtension,
  type DownloadTask,
  formatByteSize
} from '@shared/downloads';
import { buildDownloadPreviewUrl } from '@shared/image-protocol';
import { SITE_LABELS } from '@shared/sites';
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { DownloadCoverIllustration } from './DownloadCoverIllustration';
import styles from './DownloadViewer.module.css';
import { displayTaskTitle } from './TaskRow';
import { Icon } from './ui/Icon';

const FULLSCREEN_IDLE_DELAY_MS = 2000;
const WHEEL_STEP_COOLDOWN_MS = 320;
const WHEEL_STEP_MIN_DELTA = 6;

export interface DownloadViewerProps {
  tasks: readonly DownloadTask[];
  index: number;
  onIndexChange(index: number): void;
  onClose(): void;
  onReveal(task: DownloadTask): void;
  onRedownload(task: DownloadTask): void;
  onFileMissing?(taskId: string): void;
}

function formatCounter(index: number, total: number): string {
  return `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
}

/**
 * 与每日壁纸页同款的沉浸式全屏图片浏览器：
 * 支持滚轮/方向键/左右浮标切换、2 秒无操作自动隐藏操作栏、Esc 一键退出。
 */
export function DownloadViewer({
  tasks,
  index,
  onIndexChange,
  onClose,
  onReveal,
  onRedownload,
  onFileMissing
}: DownloadViewerProps): ReactElement | null {
  const stageRef = useRef<HTMLElement | null>(null);
  const enteredFullscreenRef = useRef(false);
  const closingRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);
  const wheelLockUntilRef = useRef(0);
  const [fsIdle, setFsIdle] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const safeIndex = tasks.length === 0 ? 0 : Math.min(Math.max(index, 0), tasks.length - 1);
  const current = tasks[safeIndex];

  const clearIdleTimer = useCallback((): void => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const scheduleIdle = useCallback((): void => {
    clearIdleTimer();
    idleTimerRef.current = window.setTimeout(() => {
      idleTimerRef.current = null;
      setFsIdle(true);
    }, FULLSCREEN_IDLE_DELAY_MS);
  }, [clearIdleTimer]);

  const wakeChrome = useCallback((): void => {
    setFsIdle(false);
    scheduleIdle();
  }, [scheduleIdle]);

  const closeViewer = useCallback((): void => {
    if (closingRef.current) return;
    closingRef.current = true;
    clearIdleTimer();
    if (document.fullscreenElement !== null && document.fullscreenElement === stageRef.current) {
      void document
        .exitFullscreen()
        .catch(() => undefined)
        .finally(() => {
          onClose();
        });
      return;
    }
    onClose();
  }, [clearIdleTimer, onClose]);

  const step = useCallback(
    (delta: number): void => {
      if (tasks.length <= 1) return;
      onIndexChange((safeIndex + delta + tasks.length) % tasks.length);
      wakeChrome();
    },
    [onIndexChange, safeIndex, tasks.length, wakeChrome]
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (stage === null) return;
    stage.focus({ preventScroll: true });
    scheduleIdle();

    void stage
      .requestFullscreen?.()
      .then(() => {
        enteredFullscreenRef.current = true;
      })
      .catch(() => {
        // 全屏不可用时保持 fixed 沉浸层展示
      });

    const handleFullscreenChange = (): void => {
      if (enteredFullscreenRef.current && document.fullscreenElement !== stage && !closingRef.current) {
        closingRef.current = true;
        clearIdleTimer();
        onClose();
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      clearIdleTimer();
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (document.fullscreenElement === stage) {
        void document.exitFullscreen().catch(() => undefined);
      }
    };
  }, [clearIdleTimer, onClose, scheduleIdle]);

  useEffect(() => {
    const stage = stageRef.current;
    if (stage === null) return;
    const handleWheel = (event: WheelEvent): void => {
      event.preventDefault();
      wakeChrome();
      if (tasks.length <= 1) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(delta) < WHEEL_STEP_MIN_DELTA) return;
      const now = Date.now();
      if (now < wheelLockUntilRef.current) return;
      wheelLockUntilRef.current = now + WHEEL_STEP_COOLDOWN_MS;
      step(delta > 0 ? 1 : -1);
    };
    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      stage.removeEventListener('wheel', handleWheel);
    };
  }, [step, tasks.length, wakeChrome]);

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>): void => {
      wakeChrome();
      if (event.key === 'Escape') {
        event.preventDefault();
        closeViewer();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
      }
    },
    [closeViewer, step, wakeChrome]
  );

  if (current === undefined) return null;

  const title = displayTaskTitle(current);
  const ext = downloadFileExtension(current);
  const sizeLabel = current.bytesTotal > 0 ? formatByteSize(current.bytesTotal) : formatByteSize(current.bytesDone);
  const fullSrc = buildDownloadPreviewUrl(current.id, current.updatedAt, { full: true });
  const loadFailed = failedSrc === fullSrc;

  return (
    <section
      ref={stageRef}
      tabIndex={-1}
      className={styles.stage}
      data-idle={fsIdle ? 'true' : undefined}
      role="dialog"
      aria-modal="true"
      aria-label={`预览 ${SITE_LABELS[current.site]} ${title}`}
      onKeyDown={handleKeyDown}
      onPointerMove={wakeChrome}
      onPointerDown={wakeChrome}
    >
      <button
        type="button"
        className={styles.canvasButton}
        aria-label="退出预览"
        onClick={closeViewer}
      >
        {!loadFailed ? (
          <img
            src={fullSrc}
            alt={`${SITE_LABELS[current.site]} ${title}`}
            decoding="async"
            className={styles.image}
            onError={() => {
              setFailedSrc(fullSrc);
              onFileMissing?.(current.id);
            }}
          />
        ) : (
          <div className={styles.missingWrap}>
            <div className={styles.missingArt}>
              <DownloadCoverIllustration variant="missing" />
            </div>
            <p className={styles.missingText}>源文件已移动、删除或无法读取</p>
          </div>
        )}
      </button>

      {/* 顶部页码 + 关闭 */}
      <div className={styles.topBar}>
        <span className={styles.counter}>{formatCounter(safeIndex, tasks.length)}</span>
        <button
          type="button"
          className={styles.topClose}
          aria-label="退出预览"
          title="退出预览（Esc）"
          onClick={closeViewer}
        >
          <Icon name="close" />
        </button>
      </div>

      {/* 左右切图圆形浮标 */}
      {tasks.length > 1 ? (
        <>
          <button
            type="button"
            className={`${styles.navButton} ${styles.navPrev}`}
            aria-label="上一张"
            onClick={() => step(-1)}
          >
            <Icon name="left" />
          </button>
          <button
            type="button"
            className={`${styles.navButton} ${styles.navNext}`}
            aria-label="下一张"
            onClick={() => step(1)}
          >
            <Icon name="right" />
          </button>
        </>
      ) : null}

      {/* 底部极简信息与操作栏 */}
      <div className={styles.footer}>
        <div className={styles.info}>
          <span className={styles.title}>{title}</span>
          <span className={styles.meta}>
            {SITE_LABELS[current.site]}
            {ext !== '' ? ` · ${ext}` : ''}
            {` · ${sizeLabel}`}
          </span>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.actionPill}
            title="打开所在文件夹"
            onClick={() => onReveal(current)}
          >
            <Icon name="folder" />
            <span>所在文件夹</span>
          </button>

          <button
            type="button"
            className={styles.actionPill}
            title="重新下载"
            onClick={() => {
              onRedownload(current);
              closeViewer();
            }}
          >
            <Icon name="refresh" />
            <span>重新下载</span>
          </button>

          <button
            type="button"
            className={`${styles.actionPill} ${styles.primaryPill}`}
            onClick={closeViewer}
          >
            <Icon name="exitFullscreen" />
            <span>退出</span>
          </button>
        </div>
      </div>
    </section>
  );
}
