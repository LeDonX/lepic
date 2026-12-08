import type { ButtonHTMLAttributes, MouseEvent, ReactElement } from 'react';
import { useRef, useState } from 'react';

import styles from './Controls.module.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  loading?: boolean;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  onClick,
  ...props
}: ButtonProps): ReactElement {
  const [ripple, setRipple] = useState<{ id: number; x: number; y: number } | null>(null);
  const rippleSeq = useRef(0);
  const classes = [styles.button, styles[variant], styles[size], className]
    .filter(Boolean)
    .join(' ');
  const isDisabled = Boolean(disabled || loading);

  const handleClick = (event: MouseEvent<HTMLButtonElement>): void => {
    if (!isDisabled) {
      const rect = event.currentTarget.getBoundingClientRect();
      const hasPointerPos = event.clientX !== 0 || event.clientY !== 0;
      const x = hasPointerPos ? event.clientX - rect.left : rect.width / 2;
      const y = hasPointerPos ? event.clientY - rect.top : rect.height / 2;
      setRipple({ id: ++rippleSeq.current, x, y });
    }
    onClick?.(event);
  };

  return (
    <button
      {...props}
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={handleClick}
    >
      <span className={styles.surface} aria-hidden="true">
        {ripple && (
          <span
            key={ripple.id}
            className={styles.ripple}
            style={{ left: `${ripple.x}px`, top: `${ripple.y}px` }}
            onAnimationEnd={() => setRipple(null)}
          />
        )}
      </span>
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      {children}
    </button>
  );
}

export interface IconButtonProps extends ButtonProps {
  'aria-label': string;
}

export function IconButton({ className, ...props }: IconButtonProps): ReactElement {
  return <Button {...props} className={[styles.iconButton, className].filter(Boolean).join(' ')} />;
}
