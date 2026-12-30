import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createDownloadsPreviewHandler } from '@main/ipc/handlers/downloads-preview';
import type { DownloadTask } from '@shared/downloads';
import { buildDownloadPreviewUrl, parseDownloadPreviewUrl } from '@shared/image-protocol';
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
  directory = mkdtempSync(join(tmpdir(), 'booru-preview-'));
});

afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
});

describe('downloads-preview 协议与处理', () => {
  it('build / parse 往返保持 taskId 与 full 参数一致并拒绝非法地址', () => {
    const url = buildDownloadPreviewUrl('task-1', 12345);
    expect(parseDownloadPreviewUrl(url)).toEqual({ taskId: 'task-1' });
    const fullUrl = buildDownloadPreviewUrl('task-1', 12345, { full: true });
    expect(parseDownloadPreviewUrl(fullUrl)).toEqual({ taskId: 'task-1', full: true });
    expect(parseDownloadPreviewUrl('lepic-image://stream/?url=https://files.yande.re/a.jpg&rid=1')).toBeNull();
    expect(parseDownloadPreviewUrl('lepic-image://download/')).toBeNull();
  });

  it('full=1 请求跳过缩略图缩放直接返回原文件', async () => {
    const destPath = join(directory, 'large.png');
    const payload = new Uint8Array(600 * 1024);
    payload[0] = 0x89;
    payload[1] = 0x50;
    writeFileSync(destPath, payload);

    const createThumbnail = vi.fn(async () => new Uint8Array([1, 2, 3]));
    const handler = createDownloadsPreviewHandler({
      list: () => [makeTask(destPath)],
      transport: vi.fn(),
      createThumbnail
    });

    const thumbResp = await handler('task-1');
    expect(thumbResp.status).toBe(200);
    expect(createThumbnail).toHaveBeenCalledTimes(1);

    const fullResp = await handler('task-1', undefined, { full: true });
    expect(fullResp.status).toBe(200);
    expect(fullResp.headers.get('content-type')).toBe('image/png');
    expect(createThumbnail).toHaveBeenCalledTimes(1);
    expect((await fullResp.arrayBuffer()).byteLength).toBe(payload.byteLength);
  });

  it('本地小文件直接返回对应 MIME 与内容', async () => {
    const destPath = join(directory, 'abc.jpg');
    const payload = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
    writeFileSync(destPath, payload);

    const handler = createDownloadsPreviewHandler({
      list: () => [makeTask(destPath)],
      transport: vi.fn()
    });

    const response = await handler('task-1');
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('image/jpeg');
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(payload);
  });

  it('本地不存在但有缓存 previewUrl 时走代理流', async () => {
    const payload = new Uint8Array([1, 2, 3, 4]);
    const transport = vi.fn(async () => ({
      ok: true,
      status: 200,
      headers: { get: (name: string) => (name === 'content-type' ? 'image/jpeg' : null) },
      body: null,
      arrayBuffer: async () => payload.buffer
    }));

    const handler = createDownloadsPreviewHandler({
      list: () => [
        makeTask(join(directory, 'missing.jpg'), {
          status: 'downloading',
          previewUrl: 'https://assets.yande.re/data/preview/abc.jpg'
        })
      ],
      transport
    });

    const response = await handler('task-1');
    expect(response.status).toBe(200);
    expect(transport).toHaveBeenCalledTimes(1);
  });

  it('任务不存在或无任何可用来源时返回 404', async () => {
    const handler = createDownloadsPreviewHandler({
      list: () => [makeTask(join(directory, 'missing.jpg'), { status: 'queued' })],
      transport: vi.fn()
    });

    expect((await handler('unknown')).status).toBe(404);
    expect((await handler('task-1')).status).toBe(404);
  });
});
