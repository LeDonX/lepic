import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createDownloadsOpenHandler } from '@main/ipc/handlers/downloads-open';
import type { DownloadTask } from '@shared/downloads';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function makeTask(destPath: string, overrides: Partial<DownloadTask> = {}): DownloadTask {
  return {
    id: 'task-1',
    site: 'yande',
    postId: 42,
    url: 'https://files.yande.re/image/abc.jpg',
    md5: 'abc123',
    destPath,
    status: 'done',
    bytesDone: 64,
    bytesTotal: 64,
    retries: 0,
    error: null,
    createdAt: 1793668940000,
    updatedAt: 1793668940000,
    ...overrides
  };
}

let directory: string;

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'booru-open-'));
});

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

describe('downloads:open', () => {
  it('本地文件存在时使用系统默认程序打开', async () => {
    const destPath = join(directory, 'abc.jpg');
    mkdirSync(directory, { recursive: true });
    writeFileSync(destPath, new Uint8Array(64));

    const openPath = vi.fn(async () => '');
    const result = await createDownloadsOpenHandler({
      list: () => [makeTask(destPath)],
      openPath
    })({ taskId: 'task-1' });

    expect(result.ok).toBe(true);
    expect(openPath).toHaveBeenCalledWith(destPath);
  });

  it('文件不存在时返回 DOWNLOAD 错误且不调用 openPath', async () => {
    const openPath = vi.fn(async () => '');
    const result = await createDownloadsOpenHandler({
      list: () => [makeTask(join(directory, 'missing.jpg'))],
      openPath
    })({ taskId: 'task-1' });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('DOWNLOAD');
      expect(result.error.message).toContain('不存在');
    }
    expect(openPath).not.toHaveBeenCalled();
  });

  it('未知任务返回 DOWNLOAD 错误', async () => {
    const openPath = vi.fn(async () => '');
    const result = await createDownloadsOpenHandler({
      list: () => [],
      openPath
    })({ taskId: 'missing' });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('DOWNLOAD');
    expect(openPath).not.toHaveBeenCalled();
  });

  it('openPath 返回错误字符串时透传为 DOWNLOAD 错误', async () => {
    const destPath = join(directory, 'abc.jpg');
    writeFileSync(destPath, new Uint8Array(64));

    const result = await createDownloadsOpenHandler({
      list: () => [makeTask(destPath)],
      openPath: vi.fn(async () => 'Access denied')
    })({ taskId: 'task-1' });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('DOWNLOAD');
      expect(result.error.detail).toContain('Access denied');
    }
  });

  it('非法入参返回 CONFIG', async () => {
    const result = await createDownloadsOpenHandler({
      list: () => [],
      openPath: vi.fn(async () => '')
    })({ taskId: '' });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('CONFIG');
  });
});
