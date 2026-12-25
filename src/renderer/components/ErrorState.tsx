import { describeErrorGuidance } from '@shared/error-guidance';
import type { AppError } from '@shared/errors';
import type { ReactElement } from 'react';

import {
  ErrorIllustration,
  resolveErrorIllustration,
  resolveErrorTone
} from './StateIllustration';
import { Button } from './ui/Button';

export interface ErrorStateProps {
  error: AppError;
  onRetry(): void;
  /** Compact horizontal layout for footer paging errors */
  compact?: boolean;
}

/**
 * 02 §2.5：错误卡片展示中文原因、错误码与下一步引导，技术细节折叠（05 §4）。
 * 引导只按 `code` 派生（`shared/error-guidance.ts`），不解析 message（DR-052）。
 * 插图使用内联 SVG，不引用外链图片（DR-100）。
 */
export function ErrorState({ error, onRetry, compact = false }: ErrorStateProps): ReactElement {
  const illustrationKind = resolveErrorIllustration(error.code);
  const tone = resolveErrorTone(illustrationKind);

  if (compact) {
    return (
      <div
        className="state-view state-view--error state-view--error-compact"
        data-tone={tone}
        role="alert"
      >
        <ErrorIllustration kind={illustrationKind} size="inline" />
        <div className="state-view__body">
          <div className="state-view__head">
            <p className="state-view__title">加载失败</p>
            <span className="state-view__code">
              <span className="state-view__code-dot" aria-hidden="true" />
              错误码：{error.code}
            </span>
          </div>
          <p className="state-view__description">{error.message}</p>
          <p className="state-view__tip state-view__tip--inline">{describeErrorGuidance(error)}</p>
          {error.detail === undefined ? null : (
            <details className="state-view__detail">
              <summary>技术详情</summary>
              <code>{error.detail}</code>
            </details>
          )}
        </div>
        <Button
          variant="primary"
          size="sm"
          type="button"
          onClick={onRetry}
          disabled={!error.retryable}
        >
          {error.retryable ? '重试' : '暂不可重试'}
        </Button>
      </div>
    );
  }

  return (
    <div className="state-view state-view--error" data-tone={tone} role="alert">
      <div className="state-view__visual">
        <ErrorIllustration kind={illustrationKind} />
      </div>
      <div className="state-view__copy">
        <span className="state-view__code">
          <span className="state-view__code-dot" aria-hidden="true" />
          错误码：{error.code}
        </span>
        <p className="state-view__title">加载失败</p>
        <p className="state-view__description">{error.message}</p>
        <p className="state-view__tip">{describeErrorGuidance(error)}</p>
        {error.detail === undefined ? null : (
          <details className="state-view__detail">
            <summary>技术详情</summary>
            <code>{error.detail}</code>
          </details>
        )}
        <div className="state-view__actions">
          <Button variant="primary" type="button" onClick={onRetry} disabled={!error.retryable}>
            {error.retryable ? '重试' : '暂不可重试'}
          </Button>
        </div>
      </div>
    </div>
  );
}
