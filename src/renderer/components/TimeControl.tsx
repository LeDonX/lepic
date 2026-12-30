import {
  dateFromIsoWeek,
  formatRankingDateInput,
  isoWeekOf,
  isoWeeksInYear,
  parseRankingDateInput,
  type RankingDate,
  type RankingPeriod,
  sameRankingPeriod,
  shiftRankingDate,
  todayRankingDate
} from '@shared/rankings';
import { type ReactElement, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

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

type SplitKind = 'week' | 'month';

interface SplitSnapshot {
  kind: SplitKind;
  year: number;
  subValue: number;
}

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

function buildMonthOptions(): SelectOption[] {
  return Array.from({ length: 12 }, (_, index) => ({
    value: String(index + 1),
    label: `${index + 1} 月`
  }));
}

function buildYearOptions(maxYear: number): SelectOption[] {
  const options: SelectOption[] = [];
  for (let value = maxYear; value >= MIN_YEAR; value -= 1) {
    options.push({ value: String(value), label: `${value} 年` });
  }
  return options;
}

function toSplitSnapshot(period: RankingPeriod, today: RankingDate): SplitSnapshot {
  if (period.kind === 'week') {
    const selectedIso = isoWeekOf(period.range.from);
    return { kind: 'week', year: selectedIso.year, subValue: selectedIso.week };
  }
  if (period.kind === 'month') {
    return { kind: 'month', year: period.date.year, subValue: period.date.month };
  }
  return { kind: 'month', year: today.year, subValue: today.month };
}

function groupLabelFor(kind: RankingPeriod['kind']): string {
  if (kind === 'week') return '榜单时间范围';
  if (kind === 'month') return '榜单月份';
  return '榜单日期';
}

/**
 * 02 §2.1 / §4：时间控件常显；日=日期，周=年 + 周，月=年 + 月。
 * 保持单/双胶囊壳体与内部控件常驻挂载，切换时平滑分裂/合并并保持年份 pill 稳固不闪烁。
 */
export function TimeControl({ period, disabled, onChange }: TimeControlProps): ReactElement {
  const today = todayRankingDate();
  const maxDate = formatRankingDateInput(today);
  const currentIso = isoWeekOf(today);
  const isSplit = period.kind === 'week' || period.kind === 'month';

  // 缓存上次单/双态数值，退出过渡期间保持原文本不跳变
  const [cached, setCached] = useState<{
    period: RankingPeriod;
    dayDate: RankingDate;
    split: SplitSnapshot;
  }>(() => ({
    period,
    dayDate: period.kind === 'day' ? period.date : today,
    split: toSplitSnapshot(period, today)
  }));

  if (!sameRankingPeriod(cached.period, period)) {
    setCached({
      period,
      dayDate:
        period.kind === 'day' ? period.date : period.kind === 'popular' ? today : cached.dayDate,
      split: isSplit ? toSplitSnapshot(period, today) : cached.split
    });
  }

  const dayDate =
    period.kind === 'day' ? period.date : period.kind === 'popular' ? today : cached.dayDate;
  const split = isSplit ? toSplitSnapshot(period, today) : cached.split;

  // 仅在 周榜 ↔ 月榜 之间切换时，触发右侧 pill 的方向性文案微滚动画
  const leftPillRef = useRef<HTMLDivElement>(null);
  const rightPillRef = useRef<HTMLDivElement>(null);
  const prevKindRef = useRef<RankingPeriod['kind']>(period.kind);
  const swapTimerRef = useRef<number | null>(null);
  const pickTimersRef = useRef<{ left: number | null; right: number | null }>({
    left: null,
    right: null
  });

  const triggerPick = (side: 'left' | 'right'): void => {
    const el = side === 'left' ? leftPillRef.current : rightPillRef.current;
    if (!el) return;
    delete el.dataset.pick;
    void el.offsetWidth;
    el.dataset.pick = 'true';
    const timer = pickTimersRef.current[side];
    if (timer !== null) window.clearTimeout(timer);
    pickTimersRef.current[side] = window.setTimeout(() => {
      const target = side === 'left' ? leftPillRef.current : rightPillRef.current;
      if (target) delete target.dataset.pick;
      pickTimersRef.current[side] = null;
    }, 240);
  };

  useLayoutEffect(() => {
    const prevKind = prevKindRef.current;
    prevKindRef.current = period.kind;
    if (
      prevKind === period.kind ||
      !(
        (prevKind === 'week' && period.kind === 'month') ||
        (prevKind === 'month' && period.kind === 'week')
      )
    ) {
      return;
    }
    const rightPill = rightPillRef.current;
    if (!rightPill) return;
    delete rightPill.dataset.swapDir;
    void rightPill.offsetWidth;
    rightPill.dataset.swapDir = period.kind === 'month' ? 'next' : 'prev';
    if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
    swapTimerRef.current = window.setTimeout(() => {
      if (rightPillRef.current) delete rightPillRef.current.dataset.swapDir;
      swapTimerRef.current = null;
    }, 260);
  }, [period.kind]);

  useEffect(() => {
    const pickTimers = pickTimersRef.current;
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (pickTimers.left !== null) window.clearTimeout(pickTimers.left);
      if (pickTimers.right !== null) window.clearTimeout(pickTimers.right);
    };
  }, []);

  const maxYear = split.kind === 'week' ? Math.max(currentIso.year, split.year) : today.year;
  const yearOptions = useMemo(() => buildYearOptions(maxYear), [maxYear]);
  const monthOptions = useMemo(() => buildMonthOptions(), []);
  const subOptions = useMemo(
    () =>
      split.kind === 'week'
        ? buildWeekOptions(split.year, { year: currentIso.year, week: currentIso.week })
        : monthOptions,
    [currentIso.week, currentIso.year, monthOptions, split.kind, split.year]
  );

  const applyDate = (value: string): void => {
    const next = parseRankingDateInput(value);
    if (next === null) return;
    onChange({ kind: 'day', date: next });
  };

  const applyYear = (value: string): void => {
    const nextYear = Number(value);
    if (!Number.isInteger(nextYear)) return;
    triggerPick('left');
    if (split.kind === 'week') {
      const maxWeek = maxIsoWeekForYear(nextYear, currentIso);
      const nextWeek = Math.min(split.subValue, maxWeek);
      const from = dateFromIsoWeek(nextYear, nextWeek);
      onChange({ kind: 'week', range: { from, to: shiftRankingDate(from, 6) } });
      return;
    }
    onChange({ kind: 'month', date: { year: nextYear, month: split.subValue, day: 1 } });
  };

  const applySubValue = (value: string): void => {
    const nextValue = Number(value);
    if (!Number.isInteger(nextValue)) return;
    triggerPick('right');
    if (split.kind === 'week') {
      const from = dateFromIsoWeek(split.year, nextValue);
      onChange({ kind: 'week', range: { from, to: shiftRankingDate(from, 6) } });
      return;
    }
    onChange({ kind: 'month', date: { year: split.year, month: nextValue, day: 1 } });
  };

  const layout = isSplit ? 'split' : 'single';

  return (
    <div
      className={styles.root}
      role="group"
      aria-label={groupLabelFor(period.kind)}
      data-layout={layout}
      data-disabled={disabled ? 'true' : undefined}
    >
      <div className={styles.grid}>
        <div ref={leftPillRef} className={`${styles.pill} ${styles.paneLeft}`}>
          <div className={styles.pillClip}>
            <div
              className={`${styles.layer} ${styles.layerDay}`}
              aria-hidden={isSplit}
              data-active={!isSplit ? 'true' : 'false'}
            >
              <DatePicker
                className={styles.field}
                aria-label="榜单日期"
                value={formatRankingDateInput(dayDate)}
                max={maxDate}
                disabled={disabled || isSplit}
                onValueChange={applyDate}
              />
            </div>
            <div
              className={`${styles.layer} ${styles.layerYear}`}
              aria-hidden={!isSplit}
              data-active={isSplit ? 'true' : 'false'}
            >
              <Select
                className={styles.field}
                aria-label="榜单年份"
                value={String(split.year)}
                options={yearOptions}
                disabled={disabled || !isSplit}
                onValueChange={applyYear}
              />
            </div>
          </div>
        </div>

        <div
          ref={rightPillRef}
          className={`${styles.pill} ${styles.paneRight}`}
          aria-hidden={!isSplit}
        >
          <div className={styles.pillClip}>
            <div className={styles.rightInner}>
              <Select
                className={styles.field}
                aria-label={split.kind === 'week' ? '榜单周数' : '榜单月份'}
                value={String(split.subValue)}
                options={subOptions}
                disabled={disabled || !isSplit}
                onValueChange={applySubValue}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
