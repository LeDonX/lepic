import { ERROR_CODES } from '@shared/constants';
import { describe, expect, it } from 'vitest';

import {
  type EmptyIllustrationKind,
  type LoadingIllustrationKind,
  resolveEmptyTone,
  resolveErrorIllustration,
  resolveErrorTone,
  resolveLoadingTone,
  type StateTone
} from '../../src/renderer/components/state-illustration-map';

const VALID_TONES: readonly StateTone[] = ['sky', 'rose', 'lavender', 'amber', 'coral'];

const EMPTY_KINDS: readonly EmptyIllustrationKind[] = [
  'search-idle',
  'empty-results',
  'empty-favorites',
  'empty-follows',
  'empty-downloads',
  'empty-daily',
  'empty-calendar'
];

const LOADING_KINDS: readonly LoadingIllustrationKind[] = [
  'loading-gallery',
  'loading-verify',
  'loading-favorites',
  'loading-follows',
  'loading-downloads',
  'loading-daily',
  'loading-settings'
];

describe('state-illustration-map 异常与状态插画映射', () => {
  it('覆盖全部错误码并一一映射到语义化插画与合法色系', () => {
    const mapped = ERROR_CODES.map((code) => resolveErrorIllustration(code));
    expect(mapped).toHaveLength(ERROR_CODES.length);
    expect(new Set(mapped).size).toBe(ERROR_CODES.length);
    for (const kind of mapped) {
      expect(VALID_TONES).toContain(resolveErrorTone(kind));
    }
    expect(VALID_TONES).toContain(resolveErrorTone('image-load'));
  });

  it('关键错误码映射到对应插画类型', () => {
    expect(resolveErrorIllustration('NETWORK')).toBe('network');
    expect(resolveErrorIllustration('TIMEOUT')).toBe('timeout');
    expect(resolveErrorIllustration('RATE_LIMITED')).toBe('rate-limited');
    expect(resolveErrorIllustration('CF_CHALLENGE')).toBe('cf-challenge');
    expect(resolveErrorIllustration('NOT_FOUND')).toBe('not-found');
    expect(resolveErrorIllustration('SERVER')).toBe('server');
    expect(resolveErrorIllustration('PARSE')).toBe('parse');
    expect(resolveErrorIllustration('DB')).toBe('storage');
    expect(resolveErrorIllustration('DOWNLOAD')).toBe('download');
    expect(resolveErrorIllustration('CONFIG')).toBe('config');
  });

  it('全部空态与加载态插画均返回合法的配套文字色系', () => {
    for (const kind of EMPTY_KINDS) {
      expect(VALID_TONES).toContain(resolveEmptyTone(kind));
    }
    for (const kind of LOADING_KINDS) {
      expect(VALID_TONES).toContain(resolveLoadingTone(kind));
    }
    expect(resolveEmptyTone('empty-favorites')).toBe('rose');
    expect(resolveLoadingTone('loading-favorites')).toBe('rose');
    expect(resolveLoadingTone('loading-verify')).toBe('lavender');
    expect(resolveLoadingTone('loading-daily')).toBe('amber');
  });
});
