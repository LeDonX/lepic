import { postHoverMeta } from '@shared/hover-meta';
import type { Post } from '@shared/models';
import type { ReactElement } from 'react';

import styles from './HoverMeta.module.css';

export interface HoverMetaProps {
  post: Pick<Post, 'width' | 'height' | 'tags'>;
}

/**
 * 02 §2.2 / DR-098：卡片底部轻量渐变文字浮层，展示分辨率与画师，不改变卡片尺寸与网格布局。
 * 只在卡片 hover / focus-within 时淡入；纯展示信息，不拦截点击。
 */
export function HoverMeta({ post }: HoverMetaProps): ReactElement {
  const { size, artist } = postHoverMeta(post);

  return (
    <div className={styles.meta} aria-hidden="true">
      <div className={styles.row}>
        <span className={styles.size}>{size}</span>
        {artist !== null ? <span className={styles.artist}>{artist}</span> : null}
      </div>
    </div>
  );
}
