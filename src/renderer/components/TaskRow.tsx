import {
  canApplyAction,
  type DownloadAction,
  downloadFileExtension,
  downloadProgressRatio,
  downloadStatusLabel,
  type DownloadTask,
  downloadTaskTitle,
  formatByteSize
} from '@shared/downloads';
import { buildDownloadPreviewUrl } from '@shared/image-protocol';
import { SITE_LABELS } from '@shared/sites';
import type { ReactElement } from 'react';
import { useRef, useState } from 'react';

import { DownloadCoverIllustration } from './DownloadCoverIllustration';
import { ProgressBar } from './ProgressBar';
import styles from './TaskRow.module.css';
import { Icon } from './ui/Icon';

export interface TaskRowProps {
  task: DownloadTask;
  /** 当前卡片有操作在途时禁用按钮，避免重复提交 */
  busy: boolean;
  /** 点击打开时主进程确认文件已不存在/被移动 */
  fileMissing?: boolean;
  onAction(task: DownloadTask, action: DownloadAction): void;
  /** 打开首页同款图片浏览器，传入缩略图按钮作为墨水展开起点 */
  onOpen(task: DownloadTask, source?: HTMLButtonElement): void;
  /** DR-043：打开任务所在文件夹并选中文件 */
  onReveal(task: DownloadTask): void;
  /** DR-044：删除任务（文件存在时由页面询问删文件还是只删记录） */
  onDelete(task: DownloadTask): void;
}

const PRIMARY_ACTIONS: ReadonlyArray<{
  action: Exclude<DownloadAction, 'cancel' | 'redownload'>;
  label: string;
  icon: 'pause' | 'play' | 'refresh';
}> = [
  { action: 'pause', label: '暂停', icon: 'pause' },
  { action: 'resume', label: '恢复', icon: 'play' },
  { action: 'retry', label: '重试', icon: 'refresh' }
];

function compactStatusText(
  status: DownloadTask['status'],
  ratio: number | null,
  fileUnavailable: boolean
): string {
  if (fileUnavailable && status === 'done') return '无法打开';
  switch (status) {
    case 'queued':
      return '排队中';
    case 'downloading':
      return ratio === null ? '下载中' : `下载中 ${Math.min(99, Math.round(ratio * 100))}%`;
    case 'paused':
      return ratio !== null && ratio > 0 ? `已暂停 ${Math.round(ratio * 100)}%` : '已暂停';
    case 'verifying':
      return '校验中';
    case 'done':
      return '已完成';
    case 'failed':
      return '失败';
    default:
      return downloadStatusLabel(status, ratio);
  }
}

/**
 * 卡片标题优先避免展示冗长的 MD5 哈希（及 `site_id` 回退名），
 * 默认展示简洁的作品编号 `#postId`；自定义可读文件名模板仍原样保留。
 */
export function displayTaskTitle(task: DownloadTask): string {
  const fileName = downloadTaskTitle(task);
  const dot = fileName.lastIndexOf('.');
  const stem = dot > 0 ? fileName.slice(0, dot) : fileName;
  const normalized = stem.replace(/\s+\(\d+\)$/, '');
  const isMd5Like = /^[a-f0-9]{16,}$/i.test(normalized);
  const isSiteIdFallback = normalized.toLowerCase() === `${task.site}_${task.postId}`.toLowerCase();
  if (normalized === '' || isMd5Like || isSiteIdFallback) {
    return `#${task.postId}`;
  }
  return stem;
}

/** 02 §14.1 / T-26：单条下载任务卡片，纯净缩略图封面 / 缺损插画 + 结构化信息与操作 */
export function TaskRow({
  task,
  busy,
  fileMissing = false,
  onAction,
  onOpen,
  onReveal,
  onDelete
}: TaskRowProps): ReactElement {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const thumbButtonRef = useRef<HTMLButtonElement | null>(null);

  const title = displayTaskTitle(task);
  const ext = downloadFileExtension(task);
  const ratio = downloadProgressRatio(task);
  const isDone = task.status === 'done';
  // 未完成时固定 version=0，避免每次进度更新都触发缩略图重拉；完成或重新下载后自动刷新
  const previewSrc = buildDownloadPreviewUrl(task.id, isDone ? task.updatedAt : 0);
  const imageLoaded = loadedSrc === previewSrc;
  const imageFailed = failedSrc === previewSrc;
  // 已完成记录但源文件加载失败或点击打开确认缺失时，统一使用 missing 插画封面
  const fileUnavailable = isDone && (fileMissing || imageFailed);
  const statusText = compactStatusText(task.status, ratio, fileUnavailable);
  const canOpen = isDone && !fileUnavailable;
  const showProgress =
    task.status === 'downloading' ||
    task.status === 'verifying' ||
    task.status === 'queued' ||
    task.status === 'paused';
  const primaryAction = PRIMARY_ACTIONS.find((item) => canApplyAction(task.status, item.action));
  const canCancel = canApplyAction(task.status, 'cancel');

  const sizeLabel =
    isDone && task.bytesTotal > 0
      ? formatByteSize(task.bytesTotal)
      : task.bytesTotal > 0
        ? `${formatByteSize(task.bytesDone)} / ${formatByteSize(task.bytesTotal)}`
        : formatByteSize(task.bytesDone);

  const coverVariant = fileUnavailable
    ? 'missing'
    : task.status === 'failed'
      ? 'failed'
      : 'pending';

  const previewInner = (
    <>
      {!imageFailed ? (
        <img
          src={previewSrc}
          alt={title}
          loading="lazy"
          decoding="async"
          className={styles.thumbImage}
          data-loaded={imageLoaded ? 'true' : undefined}
          onLoad={() => setLoadedSrc(previewSrc)}
          onError={() => setFailedSrc(previewSrc)}
        />
      ) : null}

      {!imageLoaded || imageFailed ? <DownloadCoverIllustration variant={coverVariant} /> : null}

      {canOpen ? (
        <span className={styles.openOverlay} aria-hidden="true">
          <span className={styles.openOverlayPill}>
            <Icon name="external" />
            <span>打开</span>
          </span>
        </span>
      ) : null}

      {showProgress ? (
        <span className={styles.thumbProgress}>
          <ProgressBar ratio={ratio} label={`${title} 下载进度`} />
        </span>
      ) : null}
    </>
  );

  const previewElement = canOpen ? (
    <button
      ref={thumbButtonRef}
      type="button"
      className={styles.thumbButton}
      aria-label={`打开图片 ${SITE_LABELS[task.site]} ${title}`}
      title="点击预览"
      onClick={(event) => onOpen(task, event.currentTarget)}
    >
      {previewInner}
    </button>
  ) : (
    <div
      className={styles.thumbStatic}
      title={fileUnavailable ? '本地文件不存在、已移动或无法打开' : task.destPath}
    >
      {previewInner}
    </div>
  );

  return (
    <article
      className={styles.card}
      data-status={task.status}
      data-missing={fileUnavailable ? 'true' : undefined}
    >
      <div className={styles.previewWrap}>{previewElement}</div>

      <div className={styles.body}>
        <div className={styles.header}>
          {canOpen ? (
            <button
              type="button"
              className={styles.titleButton}
              title={`点击预览：${task.destPath}`}
              onClick={(event) => onOpen(task, thumbButtonRef.current ?? event.currentTarget)}
            >
              {title}
            </button>
          ) : (
            <p className={styles.title} title={task.destPath}>
              {title}
            </p>
          )}

          <span
            className={styles.statusPill}
            data-status={fileUnavailable ? 'missing' : task.status}
          >
            <span className={styles.statusDot} aria-hidden="true" />
            {statusText}
          </span>
        </div>

        <p className={styles.meta}>
          <span className={styles.siteTag}>{SITE_LABELS[task.site]}</span>
          {ext !== '' ? (
            <>
              <span className={styles.metaSep} aria-hidden="true">
                ·
              </span>
              <span className={styles.extTag}>{ext}</span>
            </>
          ) : null}
          <span className={styles.metaSep} aria-hidden="true">
            ·
          </span>
          <span className={styles.size}>{sizeLabel}</span>
        </p>

        {task.error !== null ? (
          <p className={styles.error} role="alert" title={task.error}>
            {task.error}
          </p>
        ) : fileUnavailable ? (
          <p className={styles.missingHint}>源文件已移动、删除或无法读取</p>
        ) : null}

        <div className={styles.actions}>
          {isDone && !fileUnavailable ? (
            <button
              type="button"
              className={styles.primaryAction}
              data-action="open"
              disabled={busy}
              title="预览图片"
              onClick={(event) => onOpen(task, thumbButtonRef.current ?? event.currentTarget)}
            >
              <Icon name="external" />
              <span>打开</span>
            </button>
          ) : isDone && fileUnavailable ? (
            <button
              type="button"
              className={styles.primaryAction}
              data-action="redownload"
              disabled={busy}
              title="重新下载该图片"
              onClick={() => onAction(task, 'redownload')}
            >
              <Icon name="refresh" />
              <span>重新下载</span>
            </button>
          ) : primaryAction !== undefined ? (
            <button
              type="button"
              className={styles.primaryAction}
              data-action={primaryAction.action}
              disabled={busy}
              title={primaryAction.label}
              onClick={() => onAction(task, primaryAction.action)}
            >
              <Icon name={primaryAction.icon} />
              <span>{primaryAction.label}</span>
            </button>
          ) : null}

          <div className={styles.iconActions}>
            {isDone && !fileUnavailable ? (
              <button
                type="button"
                className={styles.iconAction}
                data-action="redownload"
                disabled={busy}
                aria-label="重新下载"
                title="重新下载（覆盖当前文件）"
                onClick={() => onAction(task, 'redownload')}
              >
                <Icon name="refresh" />
              </button>
            ) : null}

            <button
              type="button"
              className={styles.iconAction}
              data-action="reveal"
              aria-label="打开所在文件夹"
              title={`打开所在文件夹：${task.destPath}`}
              onClick={() => onReveal(task)}
            >
              <Icon name="folder" />
            </button>

            {canCancel ? (
              <button
                type="button"
                className={styles.iconAction}
                data-action="cancel"
                disabled={busy}
                aria-label="取消任务"
                title="取消下载并移除"
                onClick={() => onAction(task, 'cancel')}
              >
                <Icon name="close" />
              </button>
            ) : null}

            <button
              type="button"
              className={`${styles.iconAction} ${styles.deleteAction}`}
              data-action="delete"
              disabled={busy}
              aria-label="删除任务"
              title="删除任务"
              onClick={() => onDelete(task)}
            >
              <Icon name="trash" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
