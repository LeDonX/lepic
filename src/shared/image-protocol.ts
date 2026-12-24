/** 自定义流式图片协议：让查看器 <img> 经站点 session 边收边解码，避免等整图下载完才替换 */
export const IMAGE_PROTOCOL_SCHEME = 'lepic-image';
export const IMAGE_PROTOCOL_HOST = 'stream';

export interface ParsedImageProtocolRequest {
  url: string;
  requestId: string;
}

export function buildImageProtocolUrl(url: string, requestId: string): string {
  const target = new URL(`${IMAGE_PROTOCOL_SCHEME}://${IMAGE_PROTOCOL_HOST}/`);
  target.searchParams.set('url', url);
  target.searchParams.set('rid', requestId);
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
