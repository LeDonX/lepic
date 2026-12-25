import type { ReactElement, ReactNode } from 'react';

import {
  EmptyIllustration,
  type EmptyIllustrationKind,
  resolveEmptyTone
} from './StateIllustration';

export interface EmptyStateProps {
  title: string;
  description: string;
  illustration?: EmptyIllustrationKind;
  children?: ReactNode;
}

/** 02 §2.5 / §11：空态给出原因与下一步动作；插图使用内联 SVG，不引用外链图片（DR-100） */
export function EmptyState({
  title,
  description,
  illustration = 'empty-results',
  children
}: EmptyStateProps): ReactElement {
  const tone = resolveEmptyTone(illustration);
  return (
    <div className="state-view state-view--empty" data-tone={tone}>
      <div className="state-view__visual">
        <EmptyIllustration kind={illustration} />
      </div>
      <div className="state-view__copy">
        <span className="state-view__accent-bar" aria-hidden="true" />
        <p className="state-view__title">{title}</p>
        <p className="state-view__description">{description}</p>
        {children !== undefined ? <div className="state-view__actions">{children}</div> : null}
      </div>
    </div>
  );
}
