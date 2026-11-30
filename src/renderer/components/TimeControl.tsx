import {
  formatRankingDateInput,
  parseRankingDateInput,
  type RankingDate,
  type RankingPeriod,
  shiftRankingDate,
  todayRankingDate,
  weekRangeOf
} from '@shared/rankings';
import type { ReactElement } from 'react';

import styles from './TimeControl.module.css';
import { DatePicker } from './ui/DatePicker';
import { Select } from './ui/Select';

export interface TimeControlProps {
  period: RankingPeriod;
  /** 热门或无榜单能力时禁用，但保留外观与尺寸（02 §2.1） */
  disabled: boolean;
  onChange(period: RankingPeriod): void;
}

const MIN_YEAR = 2005;

/** 02 §2.1 / §4：周榜为固定整周区间（周一—周日），用单个下拉选择，范围覆盖到 2005 年 */
function buildWeekOptions(today: RankingDate): { value: string; label: string }[] {
  const currentMonday = weekRangeOf(today).from;
  const options: { value: string; label: string }[] = [];
  for (let from = currentMonday; from.year >= MIN_YEAR; from = shiftRankingDate(from, -7)) {
    const to = shiftRankingDate(from, 6);
    options.push({
      value: formatRankingDateInput(from),
      label: `${formatRankingDateInput(from)} — ${formatRankingDateInput(to)}`
    });
  }
  return options;
}

/** 02 §2.1 / §4：时间控件常显；日=日期，周=固定整周区间，月=年 + 月 */
export function TimeControl({ period, disabled, onChange }: TimeControlProps): ReactElement {
  const today = todayRankingDate();
  const maxDate = formatRankingDateInput(today);

  if (period.kind === 'week') {
    const applyWeek = (value: string): void => {
      const from = parseRankingDateInput(value);
      if (from === null) return;
      // 整周固定为周一开始、周日结束
      onChange({ kind: 'week', range: { from, to: shiftRankingDate(from, 6) } });
    };

    return (
      <div className={styles.root} role="group" aria-label="榜单时间范围">
        <Select
          className={styles.field}
          aria-label="榜单周范围"
          value={formatRankingDateInput(period.range.from)}
          options={buildWeekOptions(today)}
          disabled={disabled}
          onValueChange={applyWeek}
        />
      </div>
    );
  }

  if (period.kind === 'month') {
    const { year, month } = period.date;
    const years: number[] = [];
    for (let value = MIN_YEAR; value <= today.year; value += 1) years.push(value);
    const applyYear = (value: string): void => {
      const nextYear = Number(value);
      if (!Number.isInteger(nextYear)) return;
      onChange({ kind: 'month', date: { year: nextYear, month, day: 1 } });
    };
    const applyMonth = (value: string): void => {
      const nextMonth = Number(value);
      if (!Number.isInteger(nextMonth)) return;
      onChange({ kind: 'month', date: { year, month: nextMonth, day: 1 } });
    };

    return (
      <div className={styles.root} role="group" aria-label="榜单月份">
        <Select
          className={styles.field}
          aria-label="榜单年份"
          value={String(year)}
          options={years.map((value) => ({ value: String(value), label: `${value} 年` }))}
          disabled={disabled}
          onValueChange={applyYear}
        />
        <Select
          className={styles.field}
          aria-label="榜单月份"
          value={String(month)}
          options={Array.from({ length: 12 }, (_, index) => ({
            value: String(index + 1),
            label: `${index + 1} 月`
          }))}
          disabled={disabled}
          onValueChange={applyMonth}
        />
      </div>
    );
  }

  // 热门与日榜都用日期控件占位；热门禁用并显示当天，尺寸与日榜一致
  const date: RankingDate = period.kind === 'day' ? period.date : today;
  const applyDate = (value: string): void => {
    const next = parseRankingDateInput(value);
    if (next === null) return;
    onChange({ kind: 'day', date: next });
  };

  return (
    <div className={styles.root} role="group" aria-label="榜单日期">
      <DatePicker
        className={styles.field}
        aria-label="榜单日期"
        value={formatRankingDateInput(date)}
        max={maxDate}
        disabled={disabled}
        onValueChange={applyDate}
      />
    </div>
  );
}
