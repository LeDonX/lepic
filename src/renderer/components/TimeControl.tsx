import {
  dateFromIsoWeek,
  formatRankingDateInput,
  isoWeekOf,
  isoWeeksInYear,
  parseRankingDateInput,
  type RankingDate,
  type RankingPeriod,
  shiftRankingDate,
  todayRankingDate
} from '@shared/rankings';
import type { ReactElement } from 'react';

import styles from './TimeControl.module.css';
import { DatePicker } from './ui/DatePicker';
import { Select, type SelectOption } from './ui/Select';

export interface TimeControlProps {
  period: RankingPeriod;
  /** 热门或无榜单能力时禁用，但保留外观与尺寸（02 §2.1） */
  disabled: boolean;
  onChange(period: RankingPeriod): void;
}

const MIN_YEAR = 2005;

/** 计算指定 ISO 年份可选的最大周数（当前年不超过本周） */
function maxIsoWeekForYear(year: number, currentIso: { year: number; week: number }): number {
  const totalWeeks = isoWeeksInYear(year);
  return year === currentIso.year ? Math.min(currentIso.week, totalWeeks) : totalWeeks;
}

/** 02 §2.1 / §4：周榜按 ISO 年 + 周选择，每项对应固定周一至周日区间 */
function buildWeekOptions(
  year: number,
  currentIso: { year: number; week: number }
): SelectOption[] {
  const maxWeek = maxIsoWeekForYear(year, currentIso);
  const options: SelectOption[] = [];
  for (let week = maxWeek; week >= 1; week -= 1) {
    options.push({ value: String(week), label: `第 ${week} 周` });
  }
  return options;
}

/** 02 §2.1 / §4：时间控件常显；日=日期，周=年 + 周，月=年 + 月 */
export function TimeControl({ period, disabled, onChange }: TimeControlProps): ReactElement {
  const today = todayRankingDate();
  const maxDate = formatRankingDateInput(today);

  if (period.kind === 'week') {
    const currentIso = isoWeekOf(today);
    const selectedIso = isoWeekOf(period.range.from);
    const maxYear = Math.max(currentIso.year, selectedIso.year);
    const years: number[] = [];
    for (let value = maxYear; value >= MIN_YEAR; value -= 1) years.push(value);

    const applyWeekYear = (value: string): void => {
      const nextYear = Number(value);
      if (!Number.isInteger(nextYear)) return;
      const maxWeek = maxIsoWeekForYear(nextYear, currentIso);
      const nextWeek = Math.min(selectedIso.week, maxWeek);
      const from = dateFromIsoWeek(nextYear, nextWeek);
      onChange({ kind: 'week', range: { from, to: shiftRankingDate(from, 6) } });
    };

    const applyWeek = (value: string): void => {
      const nextWeek = Number(value);
      if (!Number.isInteger(nextWeek)) return;
      const from = dateFromIsoWeek(selectedIso.year, nextWeek);
      onChange({ kind: 'week', range: { from, to: shiftRankingDate(from, 6) } });
    };

    return (
      <div className={styles.root} role="group" aria-label="榜单时间范围">
        <div key="week" className={styles.slot}>
          <Select
            className={styles.field}
            aria-label="榜单年份"
            value={String(selectedIso.year)}
            options={years.map((value) => ({ value: String(value), label: `${value} 年` }))}
            disabled={disabled}
            onValueChange={applyWeekYear}
          />
          <Select
            className={styles.field}
            aria-label="榜单周数"
            value={String(selectedIso.week)}
            options={buildWeekOptions(selectedIso.year, currentIso)}
            disabled={disabled}
            onValueChange={applyWeek}
          />
        </div>
      </div>
    );
  }

  if (period.kind === 'month') {
    const { year, month } = period.date;
    const years: number[] = [];
    for (let value = today.year; value >= MIN_YEAR; value -= 1) years.push(value);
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
        <div key="month" className={styles.slot}>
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
      <div key="day" className={styles.slot}>
        <DatePicker
          className={styles.field}
          aria-label="榜单日期"
          value={formatRankingDateInput(date)}
          max={maxDate}
          disabled={disabled}
          onValueChange={applyDate}
        />
      </div>
    </div>
  );
}
