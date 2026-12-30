import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

import { type ImageTransport, isAllowedImageUrl, openImageStream } from '@main/network/image-loader';
import type { DownloadTask } from '@shared/downloads';

/** 小于该阈值的本地文件或 GIF 直接返回原文件，避免不必要的缩略图重编码 */
const DIRECT_FILE_THRESHOLD_BYTES = 512 * 1024;
const THUMBNAIL_MAX_SIZE = { width: 480, height: 480 } as const;

const MIME_BY_EXT: Readonly<Record<string, string>> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
  '.avif': 'image/avif',
  '.tif': 'image/tiff',
  '.tiff': 'image/tiff'
};

export interface DownloadsPreviewDeps {
  list(): DownloadTask[];
  transport: ImageTransport;
  /** 可选：使用系统缩略图接口为大文件生成轻量预览 */
  createThumbnail?(path: string, size: { width: number; height: number }): Promise<Uint8Array | null>;
}

function mimeForPath(filePath: string): string {
  const ext = extname(filePath).toLowerCase();
  return MIME_BY_EXT[ext] ?? 'application/octet-stream';
}

function notFoundResponse(): Response {
  return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } });
}

/**
 * `lepic-image://download/?id=<taskId>`：为下载页提供缩略图。
 * 1. 优先读本地已落盘文件（大文件走缩略图，离线秒开）；
 * 2. 未落盘时若 `posts` 缓存了 `previewUrl`，走站点 session 代理缩略图；
 * 3. 均不可用返回 404，由渲染层展示占位状态。
 */
export function createDownloadsPreviewHandler(deps: DownloadsPreviewDeps) {
  return async (
    taskId: string,
    signal?: AbortSignal,
    options?: { full?: boolean }
  ): Promise<Response> => {
    const task = deps.list().find((item) => item.id === taskId) ?? null;
    if (task === null) return notFoundResponse();

    if (existsSync(task.destPath)) {
      const ext = extname(task.destPath).toLowerCase();
      const mimeType = mimeForPath(task.destPath);
      if (!mimeType.startsWith('image/')) return notFoundResponse();

      let fileSize = 0;
      try {
        fileSize = statSync(task.destPath).size;
      } catch {
        return notFoundResponse();
      }

      if (fileSize <= 0) return notFoundResponse();

      // 列表缩略图对大图片优先生成轻量预览；查看器请求 `full=1` 时直接返回原图
      if (
        options?.full !== true &&
        ext !== '.gif' &&
        fileSize > DIRECT_FILE_THRESHOLD_BYTES &&
        deps.createThumbnail !== undefined
      ) {
        try {
          const thumb = await deps.createThumbnail(task.destPath, THUMBNAIL_MAX_SIZE);
          if (thumb !== null && thumb.byteLength > 0) {
            return new Response(thumb, {
              status: 200,
              headers: {
                'content-type': 'image/png',
                'cache-control': 'private, max-age=3600',
                'x-content-type-options': 'nosniff',
                'x-lepic-source': 'local'
              }
            });
          }
        } catch {
          // 缩略图生成失败时回退读取原文件
        }
      }

      try {
        const bytes = await readFile(task.destPath);
        return new Response(bytes, {
          status: 200,
          headers: {
            'content-type': mimeType,
            'cache-control': 'private, max-age=3600',
            'x-content-type-options': 'nosniff',
            'x-lepic-source': 'local'
          }
        });
      } catch {
        return notFoundResponse();
      }
    }

    const previewUrl = task.previewUrl?.trim() ?? '';
    if (previewUrl !== '' && isAllowedImageUrl(previewUrl)) {
      return openImageStream(
        { requestId: `dl-preview-${taskId}`, url: previewUrl },
        { transport: deps.transport, signal }
      );
    }

    return notFoundResponse();
  };
}
