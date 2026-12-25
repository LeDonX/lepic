import type { ErrorCode } from '@shared/constants';

export type StateTone = 'sky' | 'rose' | 'lavender' | 'amber' | 'coral';

export type EmptyIllustrationKind =
  | 'search-idle'
  | 'empty-results'
  | 'empty-favorites'
  | 'empty-follows'
  | 'empty-downloads'
  | 'empty-daily'
  | 'empty-calendar';

export type LoadingIllustrationKind =
  | 'loading-gallery'
  | 'loading-verify'
  | 'loading-favorites'
  | 'loading-follows'
  | 'loading-downloads'
  | 'loading-daily'
  | 'loading-settings';

export type ErrorIllustrationKind =
  | 'network'
  | 'timeout'
  | 'rate-limited'
  | 'cf-challenge'
  | 'not-found'
  | 'server'
  | 'parse'
  | 'storage'
  | 'download'
  | 'config'
  | 'image-load';

const ERROR_ILLUSTRATION_MAP: Record<ErrorCode, ErrorIllustrationKind> = {
  NETWORK: 'network',
  TIMEOUT: 'timeout',
  RATE_LIMITED: 'rate-limited',
  CF_CHALLENGE: 'cf-challenge',
  NOT_FOUND: 'not-found',
  SERVER: 'server',
  PARSE: 'parse',
  DB: 'storage',
  DOWNLOAD: 'download',
  CONFIG: 'config'
};

const EMPTY_TONE_MAP: Record<EmptyIllustrationKind, StateTone> = {
  'search-idle': 'sky',
  'empty-results': 'sky',
  'empty-calendar': 'sky',
  'empty-daily': 'amber',
  'empty-favorites': 'rose',
  'empty-follows': 'lavender',
  'empty-downloads': 'sky'
};

const LOADING_TONE_MAP: Record<LoadingIllustrationKind, StateTone> = {
  'loading-gallery': 'sky',
  'loading-verify': 'lavender',
  'loading-favorites': 'rose',
  'loading-follows': 'lavender',
  'loading-downloads': 'sky',
  'loading-daily': 'amber',
  'loading-settings': 'sky'
};

const ERROR_TONE_MAP: Record<ErrorIllustrationKind, StateTone> = {
  network: 'coral',
  timeout: 'amber',
  'rate-limited': 'amber',
  'cf-challenge': 'lavender',
  'not-found': 'coral',
  server: 'amber',
  parse: 'coral',
  storage: 'lavender',
  download: 'coral',
  config: 'amber',
  'image-load': 'coral'
};

export function resolveErrorIllustration(code: ErrorCode): ErrorIllustrationKind {
  return ERROR_ILLUSTRATION_MAP[code];
}

export function resolveEmptyTone(kind: EmptyIllustrationKind): StateTone {
  return EMPTY_TONE_MAP[kind];
}

export function resolveLoadingTone(kind: LoadingIllustrationKind): StateTone {
  return LOADING_TONE_MAP[kind];
}

export function resolveErrorTone(kind: ErrorIllustrationKind): StateTone {
  return ERROR_TONE_MAP[kind];
}
