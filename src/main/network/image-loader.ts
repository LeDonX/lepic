import { imageHostSite } from '@shared/constants';
import { createAppError, type Result } from '@shared/errors';
import type { ImageBinary, ImageFetchInput, ImageProgress } from '@shared/ipc-contract';

/** DR-028：单张图最长等待 60s，超过 64MB 中止，避免无上限内存占用 */
export const IMAGE_TIMEOUT_MS = 60_000;
export const MAX_IMAGE_BYTES = 64 * 1024 * 1024;
const PROGRESS_INTERVAL_MS = 100;

export interface ImageTransportResponse {
  ok: boolean;
  status: number;
  headers: { get(name: string): string | null };
  body: ReadableStream<Uint8Array> | null;
  arrayBuffer(): Promise<ArrayBuffer>;
}

export type ImageTransport = (
  url: string,
  signal: AbortSignal
) => Promise<ImageTransportResponse>;

export interface ImageFetchOptions {
  transport: ImageTransport;
  onProgress?(progress: ImageProgress): void;
  timeoutMs?: number;
  now?(): number;
}

export interface ImageStreamOptions extends ImageFetchOptions {
  signal?: AbortSignal;
}

/** 03 §7 / DR-028：只允许 https 与白名单图片域名，防止 IPC 被当作任意代理 */
export function isAllowedImageUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && imageHostSite(url.hostname) !== null;
  } catch {
    return false;
  }
}

export async function fetchImageBytes(
  input: ImageFetchInput,
  options: ImageFetchOptions
): Promise<Result<ImageBinary>> {
  if (!isAllowedImageUrl(input.url)) {
    return {
      ok: false,
      error: createAppError('CONFIG', '图片地址不受支持', {
        detail: '仅允许 https 且属于已配置图片域名的地址'
      })
    };
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? IMAGE_TIMEOUT_MS;
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  let lastReport: number | null = null;
  const now = options.now ?? (() => Date.now());
  const report = (loaded: number, total: number | null, force = false): void => {
    if (options.onProgress === undefined) return;
    const current = now();
    if (!force && lastReport !== null && current - lastReport < PROGRESS_INTERVAL_MS) return;
    lastReport = current;
    options.onProgress({ requestId: input.requestId, loaded, total });
  };

  try {
    const response = await options.transport(input.url, controller.signal);
    if (!response.ok) {
      return {
        ok: false,
        error: createAppError('NETWORK', '图片加载失败，请检查网络后重试', {
          detail: `HTTP ${response.status}`,
          retryable: response.status === 429 || response.status >= 500
        })
      };
    }

    const total = parseContentLength(response.headers.get('content-length'));
    const mimeType = normalizeMimeType(response.headers.get('content-type'));

    if (response.body === null) {
      const buffer = await response.arrayBuffer();
      report(buffer.byteLength, buffer.byteLength, true);
      return { ok: true, data: { mimeType, bytes: buffer } };
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let loaded = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value === undefined) continue;

      loaded += value.byteLength;
      if (loaded > MAX_IMAGE_BYTES) {
        await reader.cancel();
        return {
          ok: false,
          error: createAppError('DOWNLOAD', '图片体积超出限制', {
            detail: `> ${MAX_IMAGE_BYTES} bytes`
          })
        };
      }

      chunks.push(value);
      report(loaded, total);
    }

    report(loaded, total, true);
    const bytes = new Uint8Array(loaded);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    return { ok: true, data: { mimeType, bytes: bytes.buffer } };
  } catch (error) {
    if (controller.signal.aborted) {
      return {
        ok: false,
        error: createAppError('TIMEOUT', '图片加载超时，请重试', { detail: `${timeoutMs}ms` })
      };
    }

    return {
      ok: false,
      error: createAppError('NETWORK', '图片加载失败，请检查网络后重试', {
        detail: error instanceof Error ? error.message : String(error)
      })
    };
  } finally {
    clearTimeout(timer);
  }
}

function isIdentityEncoding(raw: string | null): boolean {
  if (raw === null) return true;
  const normalized = raw.trim().toLowerCase();
  return normalized === '' || normalized === 'identity';
}

function emptyErrorResponse(status: number): Response {
  return new Response(null, {
    status,
    headers: { 'cache-control': 'no-store' }
  });
}

/**
 * 自定义协议流式代理：直接把上游响应块透传给 Chromium <img> 解码器，
 * 实现从上往下边加载边显示，同时通过 onProgress 上报字节进度与错误详情。
 */
export async function openImageStream(
  input: ImageFetchInput,
  options: ImageStreamOptions
): Promise<Response> {
  const reportError = (
    loaded: number,
    total: number | null,
    error: ReturnType<typeof createAppError>
  ): void => {
    options.onProgress?.({ requestId: input.requestId, loaded, total, error });
  };

  if (!isAllowedImageUrl(input.url)) {
    reportError(
      0,
      null,
      createAppError('CONFIG', '图片地址不受支持', {
        detail: '仅允许 https 且属于已配置图片域名的地址'
      })
    );
    return emptyErrorResponse(403);
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? IMAGE_TIMEOUT_MS;
  let timedOut = false;
  let cleaned = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onCallerAbort = (): void => {
    controller.abort();
  };

  const cleanup = (): void => {
    if (cleaned) return;
    cleaned = true;
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', onCallerAbort);
  };

  if (options.signal !== undefined) {
    if (options.signal.aborted) {
      cleanup();
      return emptyErrorResponse(499);
    }
    options.signal.addEventListener('abort', onCallerAbort, { once: true });
  }

  let lastReport: number | null = null;
  const now = options.now ?? (() => Date.now());
  const report = (loaded: number, total: number | null, force = false): void => {
    if (options.onProgress === undefined) return;
    const current = now();
    if (!force && lastReport !== null && current - lastReport < PROGRESS_INTERVAL_MS) return;
    lastReport = current;
    options.onProgress({ requestId: input.requestId, loaded, total });
  };

  try {
    const response = await options.transport(input.url, controller.signal);
    if (!response.ok) {
      cleanup();
      reportError(
        0,
        null,
        createAppError('NETWORK', '图片加载失败，请检查网络后重试', {
          detail: `HTTP ${response.status}`,
          retryable: response.status === 429 || response.status >= 500
        })
      );
      return emptyErrorResponse(response.status);
    }

    const total = parseContentLength(response.headers.get('content-length'));
    const mimeType = normalizeMimeType(response.headers.get('content-type'));
    const headers = new Headers({
      'content-type': mimeType,
      'cache-control': 'private, max-age=3600',
      'x-content-type-options': 'nosniff'
    });
    if (total !== null && isIdentityEncoding(response.headers.get('content-encoding'))) {
      headers.set('content-length', String(total));
    }

    if (response.body === null) {
      const buffer = await response.arrayBuffer();
      cleanup();
      if (buffer.byteLength > MAX_IMAGE_BYTES) {
        reportError(
          buffer.byteLength,
          total,
          createAppError('DOWNLOAD', '图片体积超出限制', {
            detail: `> ${MAX_IMAGE_BYTES} bytes`
          })
        );
        return emptyErrorResponse(413);
      }
      report(buffer.byteLength, buffer.byteLength, true);
      return new Response(buffer, { status: 200, headers });
    }

    const reader = response.body.getReader();
    let loaded = 0;

    const stream = new ReadableStream<Uint8Array>({
      async pull(streamController) {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              cleanup();
              report(loaded, total, true);
              streamController.close();
              return;
            }
            if (value === undefined || value.byteLength === 0) continue;

            loaded += value.byteLength;
            if (loaded > MAX_IMAGE_BYTES) {
              cleanup();
              await reader.cancel().catch(() => undefined);
              const error = createAppError('DOWNLOAD', '图片体积超出限制', {
                detail: `> ${MAX_IMAGE_BYTES} bytes`
              });
              reportError(loaded, total, error);
              streamController.error(new Error(error.message));
              return;
            }

            report(loaded, total);
            streamController.enqueue(value);
            return;
          }
        } catch (cause) {
          cleanup();
          if (options.signal?.aborted !== true) {
            const error = timedOut
              ? createAppError('TIMEOUT', '图片加载超时，请重试', { detail: `${timeoutMs}ms` })
              : createAppError('NETWORK', '图片加载失败，请检查网络后重试', {
                  detail: cause instanceof Error ? cause.message : String(cause)
                });
            reportError(loaded, total, error);
          }
          streamController.error(cause);
        }
      },
      async cancel(reason) {
        cleanup();
        await reader.cancel(reason).catch(() => undefined);
      }
    });

    return new Response(stream, { status: 200, headers });
  } catch (error) {
    cleanup();
    if (options.signal?.aborted === true) {
      return emptyErrorResponse(499);
    }
    if (timedOut || controller.signal.aborted) {
      reportError(
        0,
        null,
        createAppError('TIMEOUT', '图片加载超时，请重试', { detail: `${timeoutMs}ms` })
      );
      return emptyErrorResponse(504);
    }
    reportError(
      0,
      null,
      createAppError('NETWORK', '图片加载失败，请检查网络后重试', {
        detail: error instanceof Error ? error.message : String(error)
      })
    );
    return emptyErrorResponse(502);
  }
}

function parseContentLength(raw: string | null): number | null {
  if (raw === null) return null;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : null;
}

function normalizeMimeType(raw: string | null): string {
  if (raw === null) return 'application/octet-stream';
  const [type] = raw.split(';');
  return type === undefined || type.trim() === '' ? 'application/octet-stream' : type.trim();
}
