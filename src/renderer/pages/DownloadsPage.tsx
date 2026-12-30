import { ConfirmDialog } from '@renderer/components/ConfirmDialog';
import { DownloadViewer } from '@renderer/components/DownloadViewer';
import { EmptyState } from '@renderer/components/EmptyState';
import { ErrorState } from '@renderer/components/ErrorState';
import { LoadingState } from '@renderer/components/LoadingState';
import { TaskList } from '@renderer/components/TaskList';
import { displayTaskTitle } from '@renderer/components/TaskRow';
import { Button } from '@renderer/components/ui/Button';
import { Icon } from '@renderer/components/ui/Icon';
import {
  SegmentedControl,
  type SegmentedControlOption
} from '@renderer/components/ui/SegmentedControl';
import {
  applyDownloadProgress,
  type DownloadAction,
  type DownloadTask
} from '@shared/downloads';
import { type AppError, createAppError } from '@shared/errors';
import type { ReactElement } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import styles from './DownloadsPage.module.css';

type DownloadFilter = 'all' | 'active' | 'done' | 'failed';

function isActiveStatus(status: DownloadTask['status']): boolean {
  return (
    status === 'downloading' ||
    status === 'queued' ||
    status === 'verifying' ||
    status === 'paused'
  );
}

/** 02 §7 / T-26：下载任务列表。数据来自 `downloads:list`，增量更新靠 `downloads:progress` */
export function DownloadsPage(): ReactElement {
  const [tasks, setTasks] = useState<DownloadTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AppError | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<DownloadFilter>('all');
  const [missingIds, setMissingIds] = useState<ReadonlySet<string>>(() => new Set());
  const [viewerTaskId, setViewerTaskId] = useState<string | null>(null);
  const [deletePrompt, setDeletePrompt] = useState<DownloadTask | null>(null);
  const [clearPrompt, setClearPrompt] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const reloadTimer = useRef<number | null>(null);

  const load = useCallback(async (): Promise<void> => {
    try {
      const result = await window.booru.listDownloads();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setTasks(result.data);
      setMissingIds(new Set());
      setError(null);
    } catch {
      // 本地任务表读取异常：保留重试入口（DR-052）
      setError(createAppError('DB', '下载任务读取失败', { retryable: true }));
    } finally {
      setLoading(false);
    }
  }, []);

  // 未知任务的 queued 事件说明本地列表还没拉到它，合并一次列表（150ms 去抖）
  const scheduleReload = useCallback((): void => {
    if (reloadTimer.current !== null) return;
    reloadTimer.current = window.setTimeout(() => {
      reloadTimer.current = null;
      void load();
    }, 150);
  }, [load]);

  useEffect(() => {
    // 首次读取放到下一个 tick，避免在 effect 同步阶段触发 setState（React 19 规则）
    const initialTimer = window.setTimeout(() => {
      void load();
    }, 0);
    const unsubscribe = window.booru.onDownloadProgress((event) => {
      // queued 可能来自初始列表尚未覆盖到的任务，去抖补拉一次完整列表
      if (event.status === 'queued') scheduleReload();
      if (event.status === 'done' || event.status === 'queued') {
        setMissingIds((current) => {
          if (!current.has(event.taskId)) return current;
          const next = new Set(current);
          next.delete(event.taskId);
          return next;
        });
      }
      setTasks((current) => applyDownloadProgress(current, event));
    });
    return () => {
      window.clearTimeout(initialTimer);
      unsubscribe();
      if (reloadTimer.current !== null) {
        window.clearTimeout(reloadTimer.current);
        reloadTimer.current = null;
      }
    };
  }, [load, scheduleReload]);

  const handleAction = useCallback((task: DownloadTask, action: DownloadAction): void => {
    setBusyId(task.id);
    setActionError(null);
    void (async () => {
      try {
        const result = await window.booru.controlDownload({ taskId: task.id, action });
        if (!result.ok) {
          setActionError(result.error.message);
          return;
        }
        if (result.data.status === null) {
          setTasks((current) => current.filter((item) => item.id !== task.id));
        } else {
          const status = result.data.status;
          if (action === 'redownload') {
            setMissingIds((current) => {
              if (!current.has(task.id)) return current;
              const next = new Set(current);
              next.delete(task.id);
              return next;
            });
          }
          setTasks((current) =>
            current.map((item) =>
              item.id === task.id
                ? {
                    ...item,
                    status,
                    ...(action === 'redownload' ? { bytesDone: 0, error: null } : {})
                  }
                : item
            )
          );
        }
      } catch {
        setActionError('下载操作失败，请重试');
      } finally {
        setBusyId(null);
      }
    })();
  }, []);

  // 点击图片 / 打开按钮：使用与每日壁纸页同款的全屏浏览器预览
  const handleOpen = useCallback((task: DownloadTask): void => {
    setActionError(null);
    setViewerTaskId(task.id);
  }, []);

  const handleMarkMissing = useCallback((taskId: string): void => {
    setMissingIds((current) => {
      if (current.has(taskId)) return current;
      const next = new Set(current);
      next.add(taskId);
      return next;
    });
  }, []);

  // DR-043：打开任务所在文件夹；主进程按最终文件 / `.part` / 目录依次尝试
  const handleReveal = useCallback((task: DownloadTask): void => {
    setActionError(null);
    void (async () => {
      try {
        const result = await window.booru.revealDownload({ taskId: task.id });
        if (!result.ok) setActionError(result.error.message);
      } catch {
        setActionError('无法打开下载文件夹');
      }
    })();
  }, []);

  // DR-044：先检查文件是否存在；不存在直接删记录，存在则弹窗询问
  const handleDelete = useCallback((task: DownloadTask): void => {
    setBusyId(task.id);
    setActionError(null);
    void (async () => {
      try {
        const result = await window.booru.deleteDownload({ taskId: task.id });
        if (!result.ok) {
          setActionError(result.error.message);
          return;
        }
        if (result.data.removed) {
          setTasks((current) => current.filter((item) => item.id !== task.id));
        } else {
          setDeletePrompt(task);
        }
      } catch {
        setActionError('删除任务失败，请重试');
      } finally {
        setBusyId(null);
      }
    })();
  }, []);

  const finishDelete = useCallback((task: DownloadTask, deleteFile: boolean): void => {
    setDeleting(true);
    setActionError(null);
    void (async () => {
      try {
        const result = await window.booru.deleteDownload({ taskId: task.id, deleteFile });
        if (!result.ok) {
          setActionError(result.error.message);
          return;
        }
        setTasks((current) => current.filter((item) => item.id !== task.id));
        setDeletePrompt(null);
      } catch {
        setActionError('删除任务失败，请重试');
      } finally {
        setDeleting(false);
      }
    })();
  }, []);

  const finishClear = useCallback((): void => {
    setDeleting(true);
    setActionError(null);
    void (async () => {
      try {
        const result = await window.booru.clearDownloads();
        if (!result.ok) {
          setActionError(result.error.message);
          return;
        }
        setTasks([]);
        setMissingIds(new Set());
      } catch {
        setActionError('清空任务失败，请重试');
      } finally {
        setDeleting(false);
        setClearPrompt(false);
      }
    })();
  }, []);

  const counts = useMemo(() => {
    let active = 0;
    let paused = 0;
    let done = 0;
    let failed = 0;
    for (const task of tasks) {
      if (task.status === 'downloading' || task.status === 'queued' || task.status === 'verifying') {
        active += 1;
      } else if (task.status === 'paused') {
        paused += 1;
      } else if (task.status === 'done') {
        done += 1;
      } else if (task.status === 'failed') {
        failed += 1;
      }
    }
    return { total: tasks.length, active, paused, inProgress: active + paused, done, failed };
  }, [tasks]);

  const orderedTasks = useMemo(() => [...tasks].reverse(), [tasks]);

  const filteredTasks = useMemo(() => {
    if (filter === 'all') return orderedTasks;
    if (filter === 'active') return orderedTasks.filter((task) => isActiveStatus(task.status));
    if (filter === 'done') return orderedTasks.filter((task) => task.status === 'done');
    return orderedTasks.filter((task) => task.status === 'failed');
  }, [filter, orderedTasks]);

  const viewerTasks = useMemo(
    () => filteredTasks.filter((task) => task.status === 'done'),
    [filteredTasks]
  );

  const viewerIndex = useMemo(() => {
    if (viewerTaskId === null) return -1;
    return viewerTasks.findIndex((task) => task.id === viewerTaskId);
  }, [viewerTaskId, viewerTasks]);

  const filterOptions = useMemo<readonly SegmentedControlOption<DownloadFilter>[]>(
    () => [
      {
        value: 'all',
        label: (
          <span className={styles.filterOption}>
            全部
            {counts.total > 0 ? <span className={styles.filterCount}>{counts.total}</span> : null}
          </span>
        )
      },
      {
        value: 'active',
        label: (
          <span className={styles.filterOption}>
            进行中
            {counts.inProgress > 0 ? (
              <span className={styles.filterCount}>{counts.inProgress}</span>
            ) : null}
          </span>
        )
      },
      {
        value: 'done',
        label: (
          <span className={styles.filterOption}>
            已完成
            {counts.done > 0 ? <span className={styles.filterCount}>{counts.done}</span> : null}
          </span>
        )
      },
      {
        value: 'failed',
        label: (
          <span className={styles.filterOption}>
            失败
            {counts.failed > 0 ? (
              <span className={`${styles.filterCount} ${styles.filterCountDanger}`}>
                {counts.failed}
              </span>
            ) : null}
          </span>
        )
      }
    ],
    [counts]
  );

  return (
    <section className={styles.page} aria-label="下载">
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <h1 className={styles.title}>下载</h1>
          <p className={styles.summary}>
            共 {counts.total} 项 · 进行中 {counts.active} · 已暂停 {counts.paused} · 已完成{' '}
            {counts.done}
            {counts.failed > 0 ? ` · 失败 ${counts.failed}` : ''}
          </p>
        </div>

        <div className={styles.toolbar}>
          <SegmentedControl<DownloadFilter>
            aria-label="筛选下载任务"
            value={filter}
            options={filterOptions}
            onValueChange={setFilter}
          />

          <Button
            size="sm"
            type="button"
            className={styles.clearButton}
            disabled={loading || deleting || tasks.length === 0}
            onClick={() => setClearPrompt(true)}
          >
            <Icon name="trash" />
            <span>清空列表</span>
          </Button>
        </div>
      </header>

      {error !== null && orderedTasks.length === 0 ? (
        <ErrorState
          error={error}
          onRetry={() => {
            void load();
          }}
        />
      ) : error !== null ? (
        <div className={styles.errorBanner} role="alert">
          <Icon name="alert" />
          <span>{error.message}</span>
        </div>
      ) : null}

      {actionError !== null ? (
        <div className={styles.errorBanner} role="alert">
          <Icon name="alert" />
          <span>{actionError}</span>
          <button
            type="button"
            className={styles.errorDismiss}
            aria-label="关闭错误提示"
            onClick={() => setActionError(null)}
          >
            <Icon name="close" />
          </button>
        </div>
      ) : null}

      {loading ? (
        <LoadingState
          illustration="loading-downloads"
          title="正在读取下载任务"
          description="正在同步队列进度与本地文件状态"
        />
      ) : orderedTasks.length === 0 ? (
        // 读取失败时上方已渲染 ErrorState，避免同时出现"暂无任务"的空态（DR-052）
        error === null ? (
          <EmptyState
            title="暂无下载任务"
            description="在图片详情中按 D 或点击“下载”，任务会出现在这里，支持预览、打开图片、定位文件夹和管理。"
            illustration="empty-downloads"
          />
        ) : null
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title="当前分类暂无任务"
          description="切换上方筛选条件查看其他下载记录。"
          illustration="empty-downloads"
        >
          <Button size="sm" variant="primary" onClick={() => setFilter('all')}>
            查看全部任务
          </Button>
        </EmptyState>
      ) : (
        <TaskList
          tasks={filteredTasks}
          busyId={busyId}
          missingIds={missingIds}
          onAction={handleAction}
          onOpen={handleOpen}
          onReveal={handleReveal}
          onDelete={handleDelete}
        />
      )}

      {viewerIndex >= 0 ? (
        <DownloadViewer
          tasks={viewerTasks}
          index={viewerIndex}
          onIndexChange={(nextIndex) => {
            const target = viewerTasks[nextIndex];
            if (target !== undefined) setViewerTaskId(target.id);
          }}
          onClose={() => setViewerTaskId(null)}
          onReveal={handleReveal}
          onRedownload={(task) => handleAction(task, 'redownload')}
          onFileMissing={handleMarkMissing}
        />
      ) : null}

      {deletePrompt !== null ? (
        <ConfirmDialog
          title="删除任务"
          confirmLabel="删除文件和记录"
          secondaryLabel="仅删除记录"
          busy={deleting}
          onConfirm={() => finishDelete(deletePrompt, true)}
          onSecondary={() => finishDelete(deletePrompt, false)}
          onCancel={() => setDeletePrompt(null)}
        >
          <p>「{displayTaskTitle(deletePrompt)}」的本地文件已存在。</p>
          <p>要同时删除已下载的文件，还是只删除任务记录？</p>
        </ConfirmDialog>
      ) : null}

      {clearPrompt ? (
        <ConfirmDialog
          title="清空任务列表"
          confirmLabel="清空记录"
          busy={deleting}
          onConfirm={finishClear}
          onCancel={() => setClearPrompt(false)}
        >
          <p>将删除全部 {tasks.length} 条任务记录。</p>
          <p>已下载的文件会保留，未完成的分片会被清理。</p>
        </ConfirmDialog>
      ) : null}
    </section>
  );
}
