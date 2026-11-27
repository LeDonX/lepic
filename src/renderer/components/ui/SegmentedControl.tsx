import type { ReactElement, ReactNode } from 'react';

import styles from './SegmentedControl.module.css';

export interface SegmentedControlOption<Value extends string> {
  value: Value;
  label: ReactNode;
  disabled?: boolean;
  title?: string;
}

export interface SegmentedControlProps<Value extends string> {
  value: Value;
  options: readonly SegmentedControlOption<Value>[];
  onValueChange(value: Value): void;
  disabled?: boolean;
  className?: string;
  'aria-label': string;
}

export function SegmentedControl<Value extends string>({
  value,
  options,
  onValueChange,
  disabled = false,
  className,
  'aria-label': label
}: SegmentedControlProps<Value>): ReactElement {
  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={styles.item}
          aria-pressed={value === option.value}
          disabled={disabled || option.disabled}
          title={option.title}
          onClick={() => onValueChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
