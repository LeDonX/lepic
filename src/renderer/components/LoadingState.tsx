import type { ReactElement, ReactNode } from 'react';

import {
  LoadingIllustration,
  type LoadingIllustrationKind,
  resolveLoadingTone
} from './StateIllustration';

export interface LoadingStateProps {
  title: string;
  description?: string;
  illustration?: LoadingIllustrationKind;
  /** Optional subtle capsule tip (e.g. Cloudflare verification notice) */
  hint?: string;
  compact?: boolean;
  children?: ReactNode;
}

/** 统一加载态：柔和插画 + 同色系律动圆点 + 温润文字层级（DR-100，零外链） */
export function LoadingState({
  title,
  description,
  illustration = 'loading-gallery',
  hint,
  compact = false,
  children
}: LoadingStateProps): ReactElement {
  const tone = resolveLoadingTone(illustration);
  return (
    <div className="state-view state-view--loading" data-tone={tone} role="status" aria-live="polite">
      <div className="state-view__visual">
        <LoadingIllustration kind={illustration} compact={compact} />
      </div>
      <div className="state-view__copy">
        <div className="state-view__title-row">
          <p className="state-view__title">{title}</p>
          <span className="state-view__dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </div>
        {description !== undefined ? <p className="state-view__description">{description}</p> : null}
        {hint !== undefined ? <p className="state-view__tip">{hint}</p> : null}
        {children !== undefined ? <div className="state-view__actions">{children}</div> : null}
      </div>
    </div>
  );
}
