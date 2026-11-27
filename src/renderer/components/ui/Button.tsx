import type { ButtonHTMLAttributes, ReactElement } from 'react';

import styles from './Controls.module.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  loading?: boolean;
}

export function Button({ variant = 'secondary', size = 'md', loading = false, disabled, className, children, type = 'button', ...props }: ButtonProps): ReactElement {
  const classes = [styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ');
  return (
    <button {...props} type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined}>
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
