import {
  type KeyboardEvent,
  type ReactElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import styles from './DatePicker.module.css';
import { Icon } from './Icon';
import { Popover } from './Popover';

export interface DatePickerProps {
  value: string;
  onValueChange(value: string): void;
  min?: string;
  max?: string;
  disabled?: boolean;
  className?: string;
  'aria-label': string;
}

const parseDate = (value: string): Date => {
  const [year = 1970, month = 1, day = 1] = value.split('-').map(Number);
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return date;
};
const formatDate = (date: Date): string =>
  `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const monthLabel = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long' });
const weekdayLabels = ['一', '二', '三', '四', '五', '六', '日'];
const startOfMonth = (date: Date): Date => {
  const first = new Date(date);
  first.setDate(1);
  return first;
};
const moveMonth = (date: Date, delta: number): Date => {
  const next = startOfMonth(date);
  next.setMonth(next.getMonth() + delta);
  const last = new Date(next);
  last.setMonth(last.getMonth() + 1, 0);
  next.setDate(Math.min(date.getDate(), last.getDate()));
  return next;
};

export function DatePicker({
  value,
  onValueChange,
  min,
  max,
  disabled = false,
  className,
  'aria-label': label
}: DatePickerProps): ReactElement {
  const id = useId();
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const focusRequested = useRef(false);
  const [open, setOpen] = useState(false);
  const [activeDate, setActiveDate] = useState(value);
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(parseDate(value)));
  const [monthDir, setMonthDir] = useState<'prev' | 'next' | null>(null);
  const minValue = min ?? '0001-01-01';
  const maxValue = max ?? '9999-12-31';
  const today = formatDate(new Date());
  const canPickToday = today >= minValue && today <= maxValue;
  const clamp = (key: string): string =>
    key < minValue ? minValue : key > maxValue ? maxValue : key;
  const days = useMemo(() => {
    const first = startOfMonth(visibleMonth);
    const offset = (first.getDay() + 6) % 7;
    const last = new Date(first);
    last.setMonth(last.getMonth() + 1, 0);
    return Array.from({ length: Math.ceil((offset + last.getDate()) / 7) * 7 }, (_, index) => {
      const day = index - offset + 1;
      if (day < 1 || day > last.getDate()) return null;
      const date = new Date(first);
      date.setDate(day);
      return date;
    });
  }, [visibleMonth]);

  useLayoutEffect(() => {
    if (!open || disabled || !focusRequested.current) return;
    panelRef.current
      ?.querySelector<HTMLButtonElement>(`[data-date="${activeDate}"]`)
      ?.focus({ preventScroll: true });
    focusRequested.current = false;
  }, [activeDate, disabled, open, visibleMonth]);

  const showCalendar = (): void => {
    const key = clamp(value);
    setActiveDate(key);
    setMonthDir(null);
    setVisibleMonth(startOfMonth(parseDate(key)));
    focusRequested.current = true;
    setOpen(true);
  };
  const focusDate = (date: Date): void => {
    const key = clamp(formatDate(date));
    const nextMonth = startOfMonth(parseDate(key));
    if (nextMonth.getTime() !== visibleMonth.getTime()) {
      setMonthDir(nextMonth.getTime() > visibleMonth.getTime() ? 'next' : 'prev');
    }
    setActiveDate(key);
    setVisibleMonth(nextMonth);
    focusRequested.current = true;
  };
  const selectDate = (date: Date): void => {
    onValueChange(formatDate(date));
    setOpen(false);
  };
  const canShift = (delta: number): boolean => {
    const first = moveMonth(visibleMonth, delta);
    const last = new Date(first);
    last.setMonth(last.getMonth() + 1, 0);
    return formatDate(last) >= minValue && formatDate(first) <= maxValue;
  };
  const shiftMonth = (delta: number): void => {
    const next = moveMonth(parseDate(activeDate), delta);
    const key = clamp(formatDate(next));
    setMonthDir(delta >= 0 ? 'next' : 'prev');
    setActiveDate(key);
    setVisibleMonth(startOfMonth(parseDate(key)));
  };
  const onDayKeyDown = (event: KeyboardEvent<HTMLButtonElement>, date: Date): void => {
    const next = new Date(date);
    switch (event.key) {
      case 'ArrowLeft':
        next.setDate(next.getDate() - 1);
        break;
      case 'ArrowRight':
        next.setDate(next.getDate() + 1);
        break;
      case 'ArrowUp':
        next.setDate(next.getDate() - 7);
        break;
      case 'ArrowDown':
        next.setDate(next.getDate() + 7);
        break;
      case 'Home':
        next.setDate(next.getDate() - ((next.getDay() + 6) % 7));
        break;
      case 'End':
        next.setDate(next.getDate() + 6 - ((next.getDay() + 6) % 7));
        break;
      case 'PageUp':
      case 'PageDown':
        event.preventDefault();
        focusDate(moveMonth(date, event.key === 'PageUp' ? -1 : 1));
        return;
      default:
        return;
    }
    event.preventDefault();
    focusDate(next);
  };

  const monthKey = `${visibleMonth.getFullYear()}-${visibleMonth.getMonth()}`;

  return (
    <>
      <button
        ref={anchorRef}
        type="button"
        className={[styles.trigger, className].filter(Boolean).join(' ')}
        aria-label={`${label}，${value}`}
        aria-haspopup="dialog"
        aria-controls={open && !disabled ? id : undefined}
        aria-expanded={open && !disabled}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : showCalendar())}
      >
        <span className={styles.value}>{value}</span>
        <svg
          className={styles.calendarIcon}
          width="15"
          height="15"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 7.2a2.7 2.7 0 0 1 2.7-2.7h8.6A2.7 2.7 0 0 1 17 7.2v1.6H3Z"
            className={styles.calHead}
          />
          <rect
            x="3"
            y="4.5"
            width="14"
            height="13"
            rx="2.7"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M3 8.8h14" stroke="currentColor" strokeWidth="1.35" opacity="0.72" />
          <path
            d="M6.8 2.5v3.2m6.4-3.2v3.2"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            className={styles.calRings}
          />
          <circle cx="10" cy="12.8" r="1.3" className={styles.calDot} />
        </svg>
      </button>
      <Popover
        id={id}
        open={open && !disabled}
        onClose={() => setOpen(false)}
        anchorRef={anchorRef}
        role="dialog"
        aria-label={label}
        initialFocus={false}
      >
        <section ref={panelRef} className={styles.panel}>
          <header className={styles.header}>
            <button
              type="button"
              className={`${styles.nav} ${styles.navPrev}`}
              aria-label="上个月"
              disabled={!canShift(-1)}
              onClick={() => shiftMonth(-1)}
            >
              <Icon name="left" />
            </button>
            <strong key={monthKey} className={styles.monthTitle} aria-live="polite">
              {monthLabel.format(visibleMonth)}
            </strong>
            <button
              type="button"
              className={`${styles.nav} ${styles.navNext}`}
              aria-label="下个月"
              disabled={!canShift(1)}
              onClick={() => shiftMonth(1)}
            >
              <Icon name="right" />
            </button>
          </header>
          <div
            key={monthKey}
            data-dir={monthDir ?? undefined}
            className={styles.gridBody}
            role="grid"
            aria-label={monthLabel.format(visibleMonth)}
          >
            <div className={styles.week} role="row">
              {weekdayLabels.map((weekday) => (
                <span key={weekday} className={styles.weekday} role="columnheader">
                  {weekday}
                </span>
              ))}
            </div>
            {Array.from({ length: days.length / 7 }, (_, week) => (
              <div key={week} className={styles.week} role="row">
                {days.slice(week * 7, week * 7 + 7).map((date, index) => {
                  if (date === null) return <span key={`empty-${index}`} role="gridcell" />;
                  const key = formatDate(date);
                  return (
                    <div key={key} role="gridcell" aria-selected={key === value}>
                      <button
                        type="button"
                        data-date={key}
                        tabIndex={key === activeDate ? 0 : -1}
                        aria-label={`${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`}
                        aria-current={key === today ? 'date' : undefined}
                        className={[
                          styles.day,
                          key === value ? styles.selected : '',
                          key === today ? styles.today : ''
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        disabled={key < minValue || key > maxValue}
                        onFocus={() => setActiveDate(key)}
                        onKeyDown={(event) => onDayKeyDown(event, date)}
                        onClick={() => selectDate(date)}
                      >
                        {date.getDate()}
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          {canPickToday ? (
            <footer className={styles.footer}>
              <button
                type="button"
                className={styles.todayBtn}
                disabled={value === today}
                onClick={() => selectDate(parseDate(today))}
              >
                回到今天
              </button>
            </footer>
          ) : null}
        </section>
      </Popover>
    </>
  );
}
