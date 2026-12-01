import { type ReactElement } from 'react';

import styles from './GlassBackground.module.css';

/** DR-120 / DR-123：四个流动色块；减少动态效果时保留静态配色。 */
export function GlassBackground(): ReactElement {
  return (
    <div className={styles.root} aria-hidden="true">
      <span className={styles.orb} data-orb="1" />
      <span className={styles.orb} data-orb="2" />
      <span className={styles.orb} data-orb="3" />
      <span className={styles.orb} data-orb="4" />
    </div>
  );
}
