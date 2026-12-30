/** 自定义流式图片协议：让查看器 <img> 经站点 session 边收边解码，避免等整图下载完才替换 */
export const IMAGE_PROTOCOL_SCHEME = 'lepic-image';
export const IMAGE_PROTOCOL_HOST = 'stream';
/** 下载页缩略图路由：仅按任务 id 在主进程查本地文件或缓存预览图，不接受任意路径 */
export const IMAGE_PROTOCOL_DOWNLOAD_HOST = 'download';

export interface ParsedImageProtocolRequest {
  url: string;
  requestId: string;
}

export interface ParsedDownloadPreviewRequest {
  taskId: string;
  full?: boolean;
}

export function buildImageProtocolUrl(url: string, requestId: string): string {
  const target = new URL(`${IMAGE_PROTOCOL_SCHEME}://${IMAGE_PROTOCOL_HOST}/`);
  target.searchParams.set('url', url);
  target.searchParams.set('rid', requestId);
  return target.toString();
}

export function buildDownloadPreviewUrl(
  taskId: string,
  version?: number,
  options?: { full?: boolean }
): string {
  const target = new URL(`${IMAGE_PROTOCOL_SCHEME}://${IMAGE_PROTOCOL_DOWNLOAD_HOST}/`);
  target.searchParams.set('id', taskId);
  if (version !== undefined && Number.isFinite(version) && version > 0) {
    target.searchParams.set('v', String(Math.trunc(version)));
  }
  if (options?.full === true) {
    target.searchParams.set('full', '1');
  }
  return target.toString();
}

export function parseImageProtocolUrl(raw: string): ParsedImageProtocolRequest | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== `${IMAGE_PROTOCOL_SCHEME}:`) return null;
    if (parsed.hostname !== IMAGE_PROTOCOL_HOST) return null;
    const url = parsed.searchParams.get('url');
    const requestId = parsed.searchParams.get('rid');
    if (url === null || url === '' || url.length > 2048) return null;
    if (requestId === null || requestId === '' || requestId.length > 80) return null;
    return { url, requestId };
  } catch {
    return null;
  }
}

export function parseDownloadPreviewUrl(raw: string): ParsedDownloadPreviewRequest | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== `${IMAGE_PROTOCOL_SCHEME}:`) return null;
    if (parsed.hostname !== IMAGE_PROTOCOL_DOWNLOAD_HOST) return null;
    const taskId = parsed.searchParams.get('id');
    if (taskId === null || taskId === '' || taskId.length > 64) return null;
    const full = parsed.searchParams.get('full') === '1';
    return full ? { taskId, full: true } : { taskId };
  } catch {
    return null;
  }
}
