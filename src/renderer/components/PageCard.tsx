import type { ReactElement, ReactNode } from 'react';

import styles from './PageCard.module.css';

interface PageCardProps {
  children: ReactNode;
  /** 页面常驻挂载，仅切换 hidden，保留各页状态（T-22） */
  hidden?: boolean;
}

/** DR-121：透明页面容器，内容直接呈现在窗口背景上。 */
export function PageCard({ children, hidden = false }: PageCardProps): ReactElement {
  return (
    <div className={styles.root} hidden={hidden}>
      {children}
    </div>
  );
}
