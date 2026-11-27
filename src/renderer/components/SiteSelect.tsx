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

export function SiteSelect({ site, sites, isDisabled, disabledReason, onChange }: SiteSelectProps): ReactElement {
  return (
    <Select
      className={styles.root}
      aria-label="选择站点"
      value={site}
      options={sites.map((id) => ({ value: id, label: SITE_LABELS[id], disabled: isDisabled(id), description: isDisabled(id) ? disabledReason : undefined }))}
      onValueChange={(value) => {
        const next = sites.find((id) => id === value);
        if (next !== undefined) onChange(next);
      }}
    />
  );
}
