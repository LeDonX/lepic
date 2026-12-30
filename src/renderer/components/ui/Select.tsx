import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from 'react';

import styles from './Controls.module.css';
import { Icon } from './Icon';
import { Popover } from './Popover';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  description?: string;
  dotColor?: string;
}

/** 只滚动下拉浮层自身，不触发外层容器横向或纵向滚动 */
function scrollOptionIntoView(option: HTMLDivElement | null | undefined): void {
  const container = option?.parentElement;
  if (!option || !container) return;
  const top = option.offsetTop;
  const bottom = top + option.offsetHeight;
  const viewTop = container.scrollTop;
  const viewBottom = viewTop + container.clientHeight;
  if (top < viewTop) {
    container.scrollTop = top;
  } else if (bottom > viewBottom) {
    container.scrollTop = bottom - container.clientHeight;
  }
}

export interface SelectProps {
  value: string;
  options: readonly SelectOption[];
  onValueChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  name?: string;
  required?: boolean;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  title?: string;
}

export function Select({
  value,
  options,
  onValueChange,
  disabled = false,
  className,
  id,
  name,
  required,
  title,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy
}: SelectProps): ReactElement {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listId = `${triggerId}-listbox`;
  const anchorRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const searchRef = useRef({ text: '', time: 0 });
  const prevValueRef = useRef(value);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = options[selectedIndex];
  const selectedLabel = selected?.label ?? '';
  const prevLabelRef = useRef(selectedLabel);
  const swapTimerRef = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const expanded = open && !disabled;
  const previousDisabled = useRef(disabled);
  useLayoutEffect(() => {
    if (disabled && !previousDisabled.current) setOpen(false);
    previousDisabled.current = disabled;
  }, [disabled]);
  useLayoutEffect(() => {
    if (prevValueRef.current === value && prevLabelRef.current === selectedLabel) return;
    prevValueRef.current = value;
    prevLabelRef.current = selectedLabel;
    const trigger = anchorRef.current;
    if (!trigger) return;
    trigger.dataset.swapped = 'true';
    if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
    swapTimerRef.current = window.setTimeout(() => {
      if (anchorRef.current) delete anchorRef.current.dataset.swapped;
      swapTimerRef.current = null;
    }, 260);
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
    };
  }, [selectedLabel, value]);
  const activeOption = options[active];
  const activeIndex = activeOption && !activeOption.disabled ? active : -1;
  const close = useCallback(() => setOpen(false), []);

  useLayoutEffect(() => {
    if (!expanded) return;
    scrollOptionIntoView(optionRefs.current[selectedIndex]);
  }, [expanded, options, selectedIndex]);

  useLayoutEffect(() => {
    if (!expanded) return;
    scrollOptionIntoView(optionRefs.current[activeIndex]);
  }, [activeIndex, expanded, options]);

  const first = options.findIndex((option) => !option.disabled);
  const nextEnabled = (start: number, direction: 1 | -1) => {
    for (let index = start; index >= 0 && index < options.length; index += direction) {
      const option = options[index];
      if (option && !option.disabled) return index;
    }
    return -1;
  };
  const last = () => {
    for (let index = options.length - 1; index >= 0; index -= 1) {
      const option = options[index];
      if (option && !option.disabled) return index;
    }
    return -1;
  };
  const show = (index = selected && !selected.disabled ? selectedIndex : first) => {
    searchRef.current = { text: '', time: 0 };
    setActive(index);
    setOpen(true);
  };
  const choose = (index: number) => {
    const option = options[index];
    if (disabled || !option || option.disabled) return;
    if (option.value !== value) onValueChange(option.value);
    setOpen(false);
    anchorRef.current?.focus({ preventScroll: true });
  };
  const move = (direction: 1 | -1) => {
    const index = nextEnabled(
      activeIndex < 0 ? (direction === 1 ? 0 : options.length - 1) : activeIndex + direction,
      direction
    );
    if (index >= 0) setActive(index);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || event.nativeEvent.isComposing) return;
    if (event.key === 'Tab') {
      close();
      return;
    }
    if (event.key === 'Escape') {
      if (expanded) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      searchRef.current = { text: '', time: 0 };
      if (event.key === 'Home') {
        if (!expanded) show(first);
        else setActive(first);
      } else if (event.key === 'End') {
        if (!expanded) show(last());
        else setActive(last());
      } else if (!expanded) {
        show(event.key === 'ArrowUp' && (!selected || selected.disabled) ? last() : undefined);
      } else if (event.key === 'ArrowDown') move(1);
      else if (event.key === 'ArrowUp') move(-1);
      else choose(activeIndex);
      return;
    }
    if (event.key.length !== 1 || event.ctrlKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    event.stopPropagation();
    const now = Date.now();
    const text = `${now - searchRef.current.time < 700 ? searchRef.current.text : ''}${event.key.toLocaleLowerCase()}`;
    searchRef.current = { text, time: now };
    const repeated = Array.from(text).every((character) => character === text[0]);
    const query = repeated ? event.key.toLocaleLowerCase() : text;
    const start = expanded ? activeIndex : selectedIndex;
    for (let offset = query.length > 1 ? 0 : 1; offset <= options.length; offset += 1) {
      const index = (Math.max(start, 0) + offset) % options.length;
      const option = options[index];
      if (!option || option.disabled || !option.label.toLocaleLowerCase().startsWith(query))
        continue;
      if (expanded) setActive(index);
      else choose(index);
      break;
    }
  };

  return (
    <>
      <button
        ref={anchorRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        aria-haspopup="listbox"
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        aria-activedescendant={
          expanded && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
        }
        aria-required={required || undefined}
        disabled={disabled}
        title={title}
        className={[styles.select, className].filter(Boolean).join(' ')}
        onClick={() => {
          if (expanded) close();
          else show();
        }}
        onKeyDown={onKeyDown}
      >
        <span className={styles.selectContent}>
          {selected?.dotColor && (
            <span
              className={styles.selectDot}
              style={{ '--dot-color': selected.dotColor } as CSSProperties}
              aria-hidden="true"
            />
          )}
          <span className={styles.selectLabel} data-select-label="">
            {selectedLabel}
          </span>
        </span>
        <span className={styles.chevron} aria-hidden="true">
          <Icon name="down" />
        </span>
      </button>
      {(name !== undefined || required) && (
        <input
          className={styles.formValue}
          type="text"
          name={name}
          value={value}
          disabled={disabled}
          required={required}
          tabIndex={-1}
          aria-hidden="true"
          onChange={() => {}}
          onFocus={() => anchorRef.current?.focus({ preventScroll: true })}
          onInvalid={(event) => {
            event.preventDefault();
            anchorRef.current?.focus({ preventScroll: true });
          }}
        />
      )}
      <Popover
        open={expanded}
        onClose={close}
        anchorRef={anchorRef}
        role="listbox"
        id={listId}
        labelledBy={labelledBy ?? (ariaLabel ? undefined : triggerId)}
        aria-label={ariaLabel}
        initialFocus={false}
        className={styles.selectPopover}
      >
        {options.map((option, index) => (
          <div
            key={option.value}
            id={`${listId}-${index}`}
            ref={(element) => {
              optionRefs.current[index] = element;
            }}
            role="option"
            aria-selected={option.value === value}
            aria-disabled={option.disabled || undefined}
            aria-describedby={option.description ? `${listId}-${index}-description` : undefined}
            className={styles.option}
            data-active={index === activeIndex}
            data-disabled={option.disabled || undefined}
            onPointerDown={(event) => event.preventDefault()}
            onPointerMove={() => {
              if (!option.disabled) setActive(index);
            }}
            onClick={() => choose(index)}
          >
            <span className={styles.optionRow}>
              <span className={styles.optionMain}>
                {option.dotColor && (
                  <span
                    className={styles.selectDot}
                    style={{ '--dot-color': option.dotColor } as CSSProperties}
                    aria-hidden="true"
                  />
                )}
                <span>{option.label}</span>
              </span>
              {option.value === value && (
                <span className={styles.optionCheck} aria-hidden="true">
                  <Icon name="check" />
                </span>
              )}
            </span>
            {option.description && (
              <small id={`${listId}-${index}-description`}>{option.description}</small>
            )}
          </div>
        ))}
      </Popover>
    </>
  );
}
