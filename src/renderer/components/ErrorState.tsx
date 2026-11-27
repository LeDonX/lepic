import { describeErrorGuidance } from '@shared/error-guidance';
import type { AppError } from '@shared/errors';
import type { ReactElement } from 'react';

import { Button } from './ui/Button';

export interface ErrorStateProps {
  error: AppError;
  onRetry(): void;
}

/**
 * 02 §2.5：错误卡片展示中文原因、错误码与下一步引导，技术细节折叠（05 §4）。
 * 引导只按 `code` 派生（`shared/error-guidance.ts`），不解析 message（DR-052）。
 * 插图使用内联 SVG，不引用外链图片（DR-100）。
 */
export function ErrorState({ error, onRetry }: ErrorStateProps): ReactElement {
  return (
    <div className="state-view state-view--error" role="alert">
      <span className="state-view__illustration state-view__illustration--error" aria-hidden="true">
        <svg viewBox="0 0 96 72" role="presentation" focusable="false">
          <circle
            cx="48"
            cy="36"
            r="26"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            opacity="0.5"
          />
          <path
            d="M48 23v17"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="48" cy="49" r="2.6" fill="currentColor" />
        </svg>
      </span>
      <p className="state-view__title">加载失败</p>
      <p className="state-view__description">{error.message}</p>
      <p className="state-view__guidance">{describeErrorGuidance(error)}</p>
      <p className="state-view__code">错误码：{error.code}</p>
      {error.detail === undefined ? null : (
        <details className="state-view__detail">
          <summary>详情</summary>
          <code>{error.detail}</code>
        </details>
      )}
      <Button variant="primary" type="button" onClick={onRetry} disabled={!error.retryable}>
        {error.retryable ? '重试' : '暂不可重试'}
      </Button>
    </div>
  );
}
