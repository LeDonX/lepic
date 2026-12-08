import type { AnySiteId } from '@shared/constants';
import { SITE_LABELS } from '@shared/sites';
import type { ReactElement } from 'react';

import styles from './SiteSelect.module.css';
import { Select } from './ui/Select';

export interface SiteSelectProps {
  site: AnySiteId;
  sites: readonly AnySiteId[];
  isDisabled(id: AnySiteId): boolean;
  disabledReason: string;
  onChange(site: AnySiteId): void;
}

const SITE_DOT_COLORS: Record<AnySiteId, string> = {
  yande: '#ff8fab',
  konachan: '#7dd3fc',
  wallhaven: '#6ee7b7',
  bing: '#ffd166'
};

export function SiteSelect({
  site,
  sites,
  isDisabled,
  disabledReason,
  onChange
}: SiteSelectProps): ReactElement {
  return (
    <Select
      className={styles.root}
      aria-label="选择站点"
      value={site}
      options={sites.map((id) => ({
        value: id,
        label: SITE_LABELS[id],
        dotColor: SITE_DOT_COLORS[id],
        disabled: isDisabled(id),
        description: isDisabled(id) ? disabledReason : undefined
      }))}
      onValueChange={(value) => {
        const next = sites.find((id) => id === value);
        if (next !== undefined) onChange(next);
      }}
    />
  );
}
