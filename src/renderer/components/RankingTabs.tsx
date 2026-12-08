import { RANKING_KINDS, RANKING_LABELS, type RankingKind } from '@shared/rankings';
import type { ReactElement } from 'react';

import styles from './RankingTabs.module.css';
import { SegmentedControl } from './ui/SegmentedControl';

export interface RankingTabsProps {
  kind: RankingKind;
  /** 站点没有 `rankings` 能力时四项常显但全部禁用（02 §2.1） */
  disabled: boolean;
  onChange(kind: RankingKind): void;
}

/** 02 §2.1：工具栏第三项，热门 / 日榜 / 周榜 / 月榜分段，附带双色微动效图标 */
export function RankingTabs({ kind, disabled, onChange }: RankingTabsProps): ReactElement {
  return (
    <SegmentedControl
      className={styles.root}
      aria-label="榜单类型"
      value={kind}
      options={RANKING_KINDS.map((value) => ({
        value,
        label: (
          <span className={styles.tab}>
            <span className={styles.tabIcon} data-kind={value} aria-hidden="true">
              <RankingIcon kind={value} />
            </span>
            <span>{RANKING_LABELS[value]}</span>
          </span>
        )
      }))}
      disabled={disabled}
      onValueChange={onChange}
    />
  );
}

function RankingIcon({ kind }: { kind: RankingKind }): ReactElement {
  switch (kind) {
    case 'popular':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
          <path
            d="M8.5 1.8c.2 2.1-1.3 3.2-1.9 4.5-.5 1.1-.1 2.2.8 2.9-.3-.9.2-1.8 1.1-2.3.9 1.1 1.9 2.4 1.9 4a3.9 3.9 0 0 1-7.8 0c0-2.7 1.9-5 5.9-9.1Z"
            className={styles.flameOuter}
          />
          <circle cx="8" cy="11.3" r="1.45" className={styles.flameCore} />
        </svg>
      );
    case 'day':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
          <circle cx="8" cy="8" r="2.9" className={styles.sunCore} />
          <path
            d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1"
            className={styles.sunRays}
          />
        </svg>
      );
    case 'week':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
          <rect x="2.4" y="7.5" width="2.2" height="5.5" rx="1.1" className={styles.barOne} />
          <rect x="6.9" y="3.5" width="2.2" height="9.5" rx="1.1" className={styles.barTwo} />
          <rect x="11.4" y="5.5" width="2.2" height="7.5" rx="1.1" className={styles.barThree} />
        </svg>
      );
    case 'month':
      return (
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
          <path
            d="M11.8 10.6a4.5 4.5 0 0 1-5.8-5.8 4.6 4.6 0 1 0 5.8 5.8Z"
            className={styles.moonBody}
          />
          <circle cx="11.6" cy="4.4" r="1.1" className={styles.moonStar} />
        </svg>
      );
  }
}
