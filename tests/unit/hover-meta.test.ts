import { postHoverMeta } from '@shared/hover-meta';
import { describe, expect, it } from 'vitest';

describe('postHoverMeta hover 浮层文案', () => {
  it('尺寸按「宽 × 高」格式化', () => {
    expect(postHoverMeta({ width: 1920, height: 1080, tags: [] }).size).toBe('1920 × 1080');
  });

  it('存在 artist 标签时取第一个画师', () => {
    const result = postHoverMeta({
      width: 800,
      height: 600,
      tags: [
        { name: 'landscape', type: 'general' },
        { name: 'koh_(minagi_kou)', type: 'artist' },
        { name: 'other_artist', type: 'artist' }
      ]
    });
    expect(result.artist).toBe('koh_(minagi_kou)');
  });

  it('没有 artist 标签时画师为空', () => {
    const result = postHoverMeta({
      width: 800,
      height: 600,
      tags: [
        { name: 'landscape', type: 'general' },
        { name: 'hatsune_miku', type: 'character' }
      ]
    });
    expect(result.artist).toBeNull();
  });

  it('标签为空时不产生画师信息', () => {
    expect(postHoverMeta({ width: 300, height: 400, tags: [] }).artist).toBeNull();
  });
});
