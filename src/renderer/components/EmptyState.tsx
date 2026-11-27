import type { ReactElement, ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description: string;
  children?: ReactNode;
}

/** 02 §2.5 / §11：空态给出原因与下一步动作；插图使用内联 SVG，不引用外链图片（DR-100） */
export function EmptyState({ title, description, children }: EmptyStateProps): ReactElement {
  return (
    <div className="state-view">
      <span className="state-view__illustration" aria-hidden="true">
        <svg viewBox="0 0 96 72" role="presentation" focusable="false">
          <rect
            x="6"
            y="10"
            width="84"
            height="52"
            rx="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="32" cy="30" r="7" fill="currentColor" opacity="0.28" />
          <path
            d="M16 54l18-16 12 10 12-14 18 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.55"
          />
        </svg>
      </span>
      <p className="state-view__title">{title}</p>
      <p className="state-view__description">{description}</p>
      {children}
    </div>
  );
}
