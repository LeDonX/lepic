import { type ReactElement, useId } from 'react';

import styles from './GlassBackground.module.css';

/** DR-120：四个流动色块与静态噪点；减少动态效果时保留静态配色。 */
export function GlassBackground(): ReactElement {
  const noiseId = useId();

  return (
    <div className={styles.root} aria-hidden="true">
      <span className={styles.orb} data-orb="1" />
      <span className={styles.orb} data-orb="2" />
      <span className={styles.orb} data-orb="3" />
      <span className={styles.orb} data-orb="4" />
      <svg className={styles.noise} width="100%" height="100%" focusable="false">
        <defs>
          <filter id={noiseId} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${noiseId})`} />
      </svg>
    </div>
  );
}
