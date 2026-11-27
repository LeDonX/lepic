import { RANKING_KINDS, RANKING_LABELS, type RankingKind } from '@shared/rankings';
import type { ReactElement } from 'react';

import { SegmentedControl } from './ui/SegmentedControl';

export interface RankingTabsProps {
  kind: RankingKind;
  /** 站点没有 `rankings` 能力时四项常显但全部禁用（02 §2.1） */
  disabled: boolean;
  onChange(kind: RankingKind): void;
}

/** 02 §2.1：工具栏第三项，热门 / 日榜 / 周榜 / 月榜分段 */
export function RankingTabs({ kind, disabled, onChange }: RankingTabsProps): ReactElement {
  return (
    <SegmentedControl
      aria-label="榜单类型"
      value={kind}
      options={RANKING_KINDS.map((value) => ({ value, label: RANKING_LABELS[value] }))}
      disabled={disabled}
      onValueChange={onChange}
    />
  );
}
