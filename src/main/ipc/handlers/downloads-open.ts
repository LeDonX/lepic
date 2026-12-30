import { existsSync } from 'node:fs';

import type { DownloadTask } from '@shared/downloads';
import { AppErrorException, createAppError, type Result } from '@shared/errors';

import { parseDownloadOpenInput } from '../downloads-input';

export interface DownloadsOpenDeps {
  list(): DownloadTask[];
  /** Electron `shell.openPath`：用系统默认程序打开文件，返回空串表示成功 */
  openPath(path: string): Promise<string>;
}

export type DownloadsOpenHandler = (raw: unknown) => Promise<Result<null>>;

/**
 * `downloads:open`：使用系统默认程序打开已下载的本地文件。
 * 路径只来自本地任务表，不接受渲染层传入路径（与 DR-043 一致）。
 */
export function createDownloadsOpenHandler(deps: DownloadsOpenDeps): DownloadsOpenHandler {
  return async (raw) => {
    try {
      const { taskId } = parseDownloadOpenInput(raw);
      const task = deps.list().find((item) => item.id === taskId) ?? null;
      if (task === null) {
        throw new AppErrorException(
          createAppError('DOWNLOAD', '下载任务不存在', { detail: taskId, retryable: false })
        );
      }
      if (!existsSync(task.destPath)) {
        throw new AppErrorException(
          createAppError('DOWNLOAD', '本地文件不存在或已被移动', {
            detail: task.destPath,
            retryable: false
          })
        );
      }
      const failure = await deps.openPath(task.destPath);
      if (failure !== '') {
        throw new AppErrorException(
          createAppError('DOWNLOAD', '无法打开文件', { detail: failure, retryable: false })
        );
      }
      return { ok: true, data: null };
    } catch (error) {
      if (error instanceof AppErrorException) return { ok: false, error: error.appError };
      return {
        ok: false,
        error: createAppError('DOWNLOAD', '打开文件失败', {
          detail: error instanceof Error ? error.message : String(error),
          cause: error
        })
      };
    }
  };
}
