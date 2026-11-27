import type { Post } from './models';

export interface PostHoverMeta {
  /** 「宽 × 高」像素文案 */
  size: string;
  /** 首个画师标签名；没有 type=artist 标签时为 null */
  artist: string | null;
}

/**
 * 02 §2.2 / DR-098：卡片 hover 浮层只展示尺寸与首个画师，不显示站点名。
 * 纯函数，便于单测覆盖标签挑选规则。
 */
export function postHoverMeta(post: Pick<Post, 'width' | 'height' | 'tags'>): PostHoverMeta {
  const artistTag = post.tags.find((tag) => tag.type === 'artist');
  return {
    size: `${post.width} × ${post.height}`,
    artist: artistTag?.name ?? null
  };
}
