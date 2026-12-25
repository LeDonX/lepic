import type { ReactElement } from 'react';
import { useId } from 'react';

import {
  type EmptyIllustrationKind,
  type ErrorIllustrationKind,
  type LoadingIllustrationKind,
  resolveEmptyTone,
  resolveErrorIllustration,
  resolveErrorTone,
  resolveLoadingTone,
  type StateTone
} from './state-illustration-map';
import styles from './StateIllustration.module.css';

export type { EmptyIllustrationKind, ErrorIllustrationKind, LoadingIllustrationKind, StateTone };
export { resolveEmptyTone, resolveErrorIllustration, resolveErrorTone, resolveLoadingTone };

interface SparkleProps {
  cx: number;
  cy: number;
  size: number;
  fill: string;
  className?: string;
}

/** 4-point star sparkle accent shared across illustrations */
function Sparkle({ cx, cy, size, fill, className }: SparkleProps): ReactElement {
  const s = size;
  const k = size * 0.28;
  const d = `M${cx} ${cy - s} Q${cx + k} ${cy - k} ${cx + s} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + s} Q${cx - k} ${cy + k} ${cx - s} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - s}Z`;
  return <path d={d} fill={fill} className={className} />;
}

interface CloudProps {
  x: number;
  y: number;
  scale?: number;
  fill: string;
  stroke?: string;
  opacity?: number;
}

/** Soft rounded puffy cloud silhouette */
function Cloud({
  x,
  y,
  scale = 1,
  fill,
  stroke = 'none',
  opacity = 1
}: CloudProps): ReactElement {
  return (
    <path
      d="M12 28h34a9 9 0 0 0 1-17.94A12 12 0 0 0 24.4 8.2 9.5 9.5 0 0 0 12 28Z"
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke === 'none' ? 0 : 1.5}
      strokeLinejoin="round"
      opacity={opacity}
    />
  );
}

interface SharedDefsProps {
  prefix: string;
  tone: StateTone;
}

function SharedDefs({ prefix, tone }: SharedDefsProps): ReactElement {
  const haloColor =
    tone === 'coral'
      ? 'var(--ill-halo-error)'
      : tone === 'amber'
        ? 'var(--ill-halo-warn)'
        : tone === 'rose'
          ? 'var(--ill-halo-rose)'
          : tone === 'lavender'
            ? 'var(--ill-halo-lavender)'
            : 'var(--ill-halo)';
  return (
    <defs>
      <radialGradient id={`${prefix}-halo`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={haloColor} stopOpacity="1" />
        <stop offset="68%" stopColor={haloColor} stopOpacity="0.28" />
        <stop offset="100%" stopColor={haloColor} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${prefix}-halo-alt`} cx="50%" cy="50%" r="50%">
        <stop
          offset="0%"
          stopColor={tone === 'coral' ? 'var(--ill-amber-soft)' : 'var(--ill-pink-soft)'}
          stopOpacity="0.72"
        />
        <stop offset="100%" stopColor="var(--ill-pink-soft)" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${prefix}-sky-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#9cd0ff" />
        <stop offset="100%" stopColor="#5c9eff" />
      </linearGradient>
      <linearGradient id={`${prefix}-sunset-grad`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#cbe4ff" />
        <stop offset="56%" stopColor="#f8d8ea" />
        <stop offset="100%" stopColor="#ffe4c4" />
      </linearGradient>
      <linearGradient id={`${prefix}-pink-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffa2be" />
        <stop offset="100%" stopColor="#ea5983" />
      </linearGradient>
      <linearGradient id={`${prefix}-coral-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ff9b9d" />
        <stop offset="100%" stopColor="#e8585f" />
      </linearGradient>
      <linearGradient id={`${prefix}-amber-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffd782" />
        <stop offset="100%" stopColor="#f09c32" />
      </linearGradient>
      <linearGradient id={`${prefix}-lavender-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#d1c8ff" />
        <stop offset="100%" stopColor="#8d82f2" />
      </linearGradient>
      <linearGradient id={`${prefix}-mint-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#8ce6ca" />
        <stop offset="100%" stopColor="#3cae8b" />
      </linearGradient>
      <linearGradient id={`${prefix}-glass-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--ill-glass)" />
        <stop offset="100%" stopColor="var(--ill-glass-alt)" />
      </linearGradient>
      <linearGradient id={`${prefix}-lens-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e4f3ff" stopOpacity="0.88" />
        <stop offset="100%" stopColor="#b5d8ff" stopOpacity="0.46" />
      </linearGradient>
      <filter id={`${prefix}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow
          dx="0"
          dy="5"
          stdDeviation="5.5"
          floodColor="var(--ill-card-shadow)"
          floodOpacity="0.85"
        />
      </filter>
    </defs>
  );
}

function BackdropBlobs({ prefix }: { prefix: string }): ReactElement {
  return (
    <g>
      <ellipse cx="110" cy="80" rx="90" ry="60" fill={`url(#${prefix}-halo)`} />
      <ellipse cx="148" cy="52" rx="44" ry="30" fill={`url(#${prefix}-halo-alt)`} />
      <ellipse cx="110" cy="133" rx="58" ry="6.5" fill="var(--ill-card-shadow)" opacity="0.38" />
    </g>
  );
}

function renderEmptyScene(kind: EmptyIllustrationKind, prefix: string): ReactElement {
  switch (kind) {
    case 'search-idle':
      return (
        <>
          <Cloud x={24} y={40} scale={0.78} fill="var(--ill-glass)" opacity={0.75} />
          <Cloud x={144} y={32} scale={0.62} fill="var(--ill-glass)" opacity={0.68} />

          {/* Left fanned background card */}
          <g transform="rotate(-11 78 86)" filter={`url(#${prefix}-shadow)`}>
            <rect
              x="44"
              y="46"
              width="66"
              height="78"
              rx="12"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="1.8"
            />
            <rect x="52" y="54" width="50" height="44" rx="8" fill="var(--ill-lavender-soft)" />
            <circle cx="67" cy="68" r="6" fill="var(--ill-lavender)" opacity="0.65" />
            <path
              d="M52 94l14-14 10 9 10-12 16 17v4a0 0 0 0 1 0 0H52Z"
              fill="var(--ill-lavender)"
              opacity="0.35"
            />
            <rect x="52" y="105" width="32" height="5" rx="2.5" fill="var(--ill-ink-soft)" />
          </g>

          {/* Right fanned background card */}
          <g transform="rotate(9 138 82)" filter={`url(#${prefix}-shadow)`}>
            <rect
              x="108"
              y="42"
              width="66"
              height="78"
              rx="12"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="1.8"
            />
            <rect x="116" y="50" width="50" height="44" rx="8" fill="var(--ill-pink-soft)" />
            <circle cx="151" cy="64" r="6.5" fill="var(--ill-pink)" opacity="0.55" />
            <path
              d="M116 90l15-13 11 8 11-11 13 16v4h-50Z"
              fill="var(--ill-pink)"
              opacity="0.32"
            />
            <rect x="116" y="101" width="28" height="5" rx="2.5" fill="var(--ill-ink-soft)" />
          </g>

          {/* Center hero gallery card */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="68"
              y="32"
              width="82"
              height="94"
              rx="15"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2"
            />
            <rect x="77" y="41" width="64" height="56" rx="10" fill={`url(#${prefix}-sunset-grad)`} />
            <circle cx="122" cy="56" r="8" fill="#fff9ea" opacity="0.92" />
            <path
              d="M77 92q16-18 32-4t32-12v14a7 7 0 0 1-7 7H84a7 7 0 0 1-7-7Z"
              fill="var(--ill-sky)"
              opacity="0.48"
            />
            <path
              d="M77 93q20-12 36-3t28-5v5a7 7 0 0 1-7 7H84a7 7 0 0 1-7-7Z"
              fill="var(--ill-sky-deep)"
              opacity="0.32"
            />
            {/* Tag chip placeholders */}
            <rect x="77" y="105" width="28" height="10" rx="5" fill="var(--ill-sky-soft)" />
            <rect x="109" y="105" width="20" height="10" rx="5" fill="var(--ill-lavender-soft)" />
          </g>

          {/* Floating magnifying glass */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <path
              d="M150 94l16 16"
              stroke={`url(#${prefix}-sky-grad)`}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M150 94l16 16"
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.6"
            />
            <circle
              cx="134"
              cy="78"
              r="21"
              fill={`url(#${prefix}-lens-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="3.5"
            />
            <circle
              cx="134"
              cy="78"
              r="21"
              fill="none"
              stroke="var(--ill-sky-deep)"
              strokeWidth="1.6"
              opacity="0.6"
            />
            <path
              d="M123 70a14 14 0 0 1 11-6"
              fill="none"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.92"
            />
            <circle cx="141" cy="84" r="2.2" fill="#ffffff" opacity="0.85" />
          </g>

          {/* Floating tag pill */}
          <g className={styles.floatAlt}>
            <rect
              x="28"
              y="98"
              width="38"
              height="18"
              rx="9"
              fill="var(--ill-glass)"
              stroke="var(--ill-glass-stroke)"
              strokeWidth="1.5"
            />
            <circle cx="38" cy="107" r="3" fill="var(--ill-sky)" />
            <rect x="45" y="105" width="14" height="4" rx="2" fill="var(--ill-ink-soft)" />
          </g>

          <Sparkle cx={56} cy={30} size={7.5} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={52} size={6} fill="var(--ill-pink)" className={styles.pulseSoft} />
          <Sparkle cx={166} cy={28} size={4} fill="var(--ill-sky)" />
          <circle cx="38" cy="70" r="3" fill="var(--ill-lavender)" opacity="0.7" />
        </>
      );

    case 'empty-calendar':
      return (
        <>
          <Cloud x={22} y={48} scale={0.75} fill="var(--ill-glass)" opacity={0.74} />
          <Cloud x={148} y={40} scale={0.65} fill="var(--ill-glass)" opacity={0.68} />

          {/* Tilted back card */}
          <rect
            x="58"
            y="34"
            width="102"
            height="92"
            rx="16"
            transform="rotate(-6 109 80)"
            fill="var(--ill-sky-soft)"
            stroke="var(--ill-glass-stroke)"
            strokeWidth="1.6"
            opacity="0.85"
          />

          {/* Main frosted calendar card */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="56"
              y="36"
              width="108"
              height="92"
              rx="16"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2"
            />
            <path
              d="M56 52a16 16 0 0 1 16-16h76a16 16 0 0 1 16 16v13H56V52Z"
              fill={`url(#${prefix}-sky-grad)`}
            />
            <path
              d="M62 46h96"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.4"
            />
            {/* Binder rings */}
            <rect
              x="82"
              y="26"
              width="10"
              height="20"
              rx="5"
              fill="var(--ill-glass)"
              stroke="var(--ill-sky-deep)"
              strokeWidth="1.8"
            />
            <rect
              x="128"
              y="26"
              width="10"
              height="20"
              rx="5"
              fill="var(--ill-glass)"
              stroke="var(--ill-sky-deep)"
              strokeWidth="1.8"
            />

            {/* Grid slots */}
            {[0, 1, 2, 3].map((col) => (
              <rect
                key={`r1-${col}`}
                x={71 + col * 21}
                y="75"
                width="15"
                height="13"
                rx="4"
                fill="var(--ill-sky-soft)"
                opacity="0.72"
              />
            ))}
            {[0, 1, 2, 3].map((col) => (
              <rect
                key={`r2-${col}`}
                x={71 + col * 21}
                y="95"
                width="15"
                height="13"
                rx="4"
                fill={col === 1 ? 'var(--ill-amber-soft)' : 'var(--ill-sky-soft)'}
                stroke={col === 1 ? 'var(--ill-amber)' : 'none'}
                strokeWidth={col === 1 ? 1.4 : 0}
                strokeDasharray={col === 1 ? '3 2' : undefined}
                opacity={col === 1 ? 1 : 0.6}
              />
            ))}
          </g>

          {/* Floating mini star medal */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="166"
              cy="96"
              r="18"
              fill="var(--ill-glass)"
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2"
            />
            <circle cx="166" cy="96" r="13" fill="var(--ill-amber-soft)" />
            <Sparkle cx={166} cy={96} size={8} fill="var(--ill-amber)" />
          </g>

          <Sparkle cx={42} cy={38} size={6.5} fill="var(--ill-lavender)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={36} size={5} fill="var(--ill-pink)" className={styles.pulseSoft} />
          <circle cx="38" cy="108" r="3.5" fill="var(--ill-sky)" opacity="0.55" />
        </>
      );

    case 'empty-daily':
      return (
        <>
          <Cloud x={18} y={36} scale={0.78} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={152} y={48} scale={0.7} fill="var(--ill-glass)" opacity={0.76} />

          {/* Arched panoramic gallery frame */}
          <g filter={`url(#${prefix}-shadow)`}>
            <path
              d="M52 126V72a58 58 0 0 1 116 0v54a10 10 0 0 1-10 10H62a10 10 0 0 1-10-10Z"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2.2"
            />
            <path
              d="M62 119V72a48 48 0 0 1 96 0v47a6 6 0 0 1-6 6H68a6 6 0 0 1-6-6Z"
              fill={`url(#${prefix}-sunset-grad)`}
            />
            {/* Soft sun halo */}
            <circle cx="110" cy="76" r="24" fill="#fff7e2" opacity="0.48" />
            <circle cx="110" cy="76" r="14" fill="#fff9ed" opacity="0.96" />
            {/* Layered horizon hills */}
            <path
              d="M62 104q24-16 48-4t48-6v25a6 6 0 0 1-6 6H68a6 6 0 0 1-6-6Z"
              fill="var(--ill-sky)"
              opacity="0.42"
            />
            <path
              d="M62 110q26-11 52 2t44-4v11a6 6 0 0 1-6 6H68a6 6 0 0 1-6-6Z"
              fill="var(--ill-sky-deep)"
              opacity="0.28"
            />
            {/* Subtle window sill */}
            <rect
              x="44"
              y="124"
              width="132"
              height="9"
              rx="4.5"
              fill="var(--ill-glass)"
              stroke="var(--ill-glass-stroke)"
              strokeWidth="1.5"
            />
          </g>

          {/* Drifting cloud across frame */}
          <g className={styles.floatSlow}>
            <Cloud x={64} y={66} scale={0.78} fill="#ffffff" opacity={0.9} />
          </g>
          <g className={styles.floatAlt}>
            <Cloud x={120} y={48} scale={0.55} fill="#ffffff" opacity={0.82} />
          </g>

          <Sparkle cx={42} cy={62} size={6.5} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={180} cy={32} size={6} fill="var(--ill-sky)" className={styles.pulseSoft} />
          <Sparkle cx={178} cy={104} size={4.5} fill="var(--ill-pink)" />
        </>
      );

    case 'empty-favorites':
      return (
        <>
          <Cloud x={24} y={42} scale={0.72} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={36} scale={0.62} fill="var(--ill-glass)" opacity={0.66} />

          {/* Tilted back photo card */}
          <g transform="rotate(-12 94 82)" filter={`url(#${prefix}-shadow)`}>
            <rect
              x="54"
              y="40"
              width="82"
              height="90"
              rx="14"
              fill="var(--ill-pink-soft)"
              stroke="var(--ill-glass-stroke)"
              strokeWidth="1.8"
            />
            <rect x="63" y="49" width="64" height="58" rx="9" fill="#ffffff" opacity="0.58" />
          </g>

          {/* Hero frosted-glass polaroid */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="68"
              y="32"
              width="88"
              height="98"
              rx="16"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2.2"
            />
            <rect
              x="77"
              y="41"
              width="70"
              height="66"
              rx="11"
              fill="var(--ill-pink-soft)"
              opacity="0.72"
            />
            {/* Signature five-point star outline (dashed gentle prompt) */}
            <path
              d="M112 52l6.2 12.6 13.9 2-10 9.8 2.4 13.8-12.5-6.6-12.5 6.6 2.4-13.8-10-9.8 13.9-2Z"
              fill="rgba(255,255,255,0.6)"
              stroke={`url(#${prefix}-pink-grad)`}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <rect x="86" y="114" width="52" height="6" rx="3" fill="var(--ill-ink-soft)" opacity="0.65" />
          </g>

          {/* Floating mini star pill */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="166"
              cy="48"
              r="14"
              fill={`url(#${prefix}-pink-grad)`}
              stroke="#ffffff"
              strokeWidth="2"
            />
            <path
              d="M166 41l2 4.1 4.5.7-3.3 3.2.8 4.5-4-2.1-4 2.1.8-4.5-3.3-3.2 4.5-.7Z"
              fill="#ffffff"
            />
          </g>

          {/* Dashed trailing arc */}
          <path
            d="M42 84q10-18 26-20"
            fill="none"
            stroke="var(--ill-pink)"
            strokeWidth="1.6"
            strokeDasharray="4 4"
            strokeLinecap="round"
            opacity="0.55"
          />
          <Sparkle cx={40} cy={72} size={6} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle
            cx={178}
            cy={94}
            size={5.5}
            fill="var(--ill-lavender)"
            className={styles.pulseSoft}
          />
          <circle cx="158" cy="122" r="3" fill="var(--ill-pink)" opacity="0.55" />
        </>
      );

    case 'empty-follows':
      return (
        <>
          <Cloud x={20} y={34} scale={0.7} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={44} scale={0.68} fill="var(--ill-glass)" opacity={0.7} />

          {/* Stacked timeline feed card back */}
          <rect
            x="56"
            y="44"
            width="108"
            height="72"
            rx="15"
            transform="rotate(-5 110 80)"
            fill="var(--ill-lavender-soft)"
            stroke="var(--ill-glass-stroke)"
            strokeWidth="1.6"
          />

          {/* Main frosted feed card */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="54"
              y="40"
              width="112"
              height="82"
              rx="16"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2"
            />
            {/* Avatar circle */}
            <circle cx="80" cy="67" r="14" fill="var(--ill-sky-soft)" />
            <circle cx="80" cy="63" r="5" fill={`url(#${prefix}-sky-grad)`} />
            <path
              d="M70 76a10.5 10.5 0 0 1 20 0"
              fill={`url(#${prefix}-sky-grad)`}
              opacity="0.82"
            />
            {/* Header skeleton lines */}
            <rect x="102" y="59" width="46" height="6" rx="3" fill="var(--ill-sky)" opacity="0.55" />
            <rect x="102" y="70" width="32" height="5" rx="2.5" fill="var(--ill-ink-soft)" opacity="0.55" />

            {/* Post thumbnail placeholders */}
            <rect
              x="68"
              y="88"
              width="26"
              height="24"
              rx="6"
              fill="var(--ill-sky-soft)"
              stroke="var(--ill-sky)"
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
            <rect
              x="98"
              y="88"
              width="26"
              height="24"
              rx="6"
              fill="var(--ill-lavender-soft)"
              stroke="var(--ill-lavender)"
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
            <rect
              x="128"
              y="88"
              width="26"
              height="24"
              rx="6"
              fill="var(--ill-pink-soft)"
              stroke="var(--ill-pink)"
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
          </g>

          {/* Floating plus / follow badge */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="166"
              cy="44"
              r="15"
              fill={`url(#${prefix}-sky-grad)`}
              stroke="#ffffff"
              strokeWidth="2.2"
            />
            <path
              d="M166 38v12M160 44h12"
              stroke="#ffffff"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>

          {/* Floating bell badge left */}
          <g className={styles.floatAlt} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="48"
              cy="98"
              r="14"
              fill="var(--ill-glass)"
              stroke="var(--ill-glass-stroke)"
              strokeWidth="1.8"
            />
            <path
              d="M48 90a5 5 0 0 1 5 5v4l1.8 2.2H41.2L43 99v-4a5 5 0 0 1 5-5Z"
              fill="var(--ill-amber)"
              opacity="0.88"
            />
            <circle cx="48" cy="103" r="1.8" fill="var(--ill-amber)" />
          </g>

          <Sparkle cx={42} cy={46} size={5.5} fill="var(--ill-lavender)" className={styles.pulseSoft} />
          <Sparkle cx={182} cy={86} size={5} fill="var(--ill-amber)" className={styles.pulseSoft} />
        </>
      );

    case 'empty-downloads':
      return (
        <>
          <Cloud x={24} y={38} scale={0.72} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={146} y={36} scale={0.62} fill="var(--ill-glass)" opacity={0.68} />

          {/* Back folder flap */}
          <g filter={`url(#${prefix}-shadow)`}>
            <path
              d="M52 72a12 12 0 0 1 12-12h24l10 10h58a12 12 0 0 1 12 12v34a14 14 0 0 1-14 14H66a14 14 0 0 1-14-14V72Z"
              fill={`url(#${prefix}-sky-grad)`}
              opacity="0.92"
            />
            {/* Soft inner blank sheets */}
            <rect
              x="66"
              y="66"
              width="88"
              height="44"
              rx="9"
              fill="#ffffff"
              opacity="0.82"
              transform="rotate(-2 110 88)"
            />
            {/* Front frosted glass pocket */}
            <path
              d="M46 88a12 12 0 0 1 12-12h104a12 12 0 0 1 12 12l-5 30a15 15 0 0 1-15 12H66a15 15 0 0 1-15-12l-5-30Z"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-sky)"
              strokeWidth="1.8"
              strokeOpacity="0.4"
            />
            <path
              d="M52 80h116"
              stroke="var(--ill-glass-stroke)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Center recessed handle notch */}
            <path
              d="M90 95h40a5 5 0 0 1 0 10H90a5 5 0 0 1 0-10Z"
              fill="var(--ill-sky-soft)"
              stroke="var(--ill-sky)"
              strokeWidth="1.2"
              opacity="0.85"
            />
          </g>

          {/* Dashed gliding path */}
          <path
            d="M110 28c-6 14-4 28 0 38"
            fill="none"
            stroke="var(--ill-sky-deep)"
            strokeWidth="1.8"
            strokeDasharray="4 4"
            strokeLinecap="round"
            opacity="0.5"
          />

          {/* Floating paper plane */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <path
              d="M138 26l-44 18 16 7 28-25Z"
              fill={`url(#${prefix}-sky-grad)`}
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M138 26l-18 33-10-8 28-25Z"
              fill="var(--ill-glass)"
              stroke="var(--ill-glass-stroke)"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </g>

          <Sparkle cx={48} cy={52} size={6} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={62} size={5.5} fill="var(--ill-pink)" className={styles.pulseSoft} />
          <circle cx="176" cy="112" r="3" fill="var(--ill-sky)" opacity="0.55" />
        </>
      );

    case 'empty-results':
    default:
      return (
        <>
          <Cloud x={20} y={44} scale={0.75} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={34} scale={0.62} fill="var(--ill-glass)" opacity={0.68} />

          {/* Tilted empty dashed frame behind */}
          <rect
            x="54"
            y="42"
            width="92"
            height="80"
            rx="14"
            transform="rotate(-8 100 82)"
            fill="var(--ill-lavender-soft)"
            stroke="var(--ill-glass-stroke)"
            strokeWidth="1.8"
            opacity="0.85"
          />

          {/* Main frosted gallery frame */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="60"
              y="38"
              width="102"
              height="86"
              rx="16"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2.2"
            />
            <rect
              x="71"
              y="49"
              width="80"
              height="50"
              rx="10"
              fill="var(--ill-sky-soft)"
              fillOpacity="0.48"
              stroke="var(--ill-sky)"
              strokeWidth="1.6"
              strokeDasharray="5 4"
            />
            {/* Minimal horizon hint inside empty frame */}
            <circle cx="91" cy="67" r="6" fill="var(--ill-sky)" opacity="0.32" />
            <path
              d="M78 90l14-12 10 8 11-11 16 15"
              fill="none"
              stroke="var(--ill-sky-deep)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.35"
            />
            <rect x="71" y="107" width="44" height="6" rx="3" fill="var(--ill-ink-soft)" opacity="0.55" />
            <rect x="121" y="107" width="22" height="6" rx="3" fill="var(--ill-sky-soft)" />
          </g>

          {/* Magnifying glass floating gently over frame */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <path
              d="M150 96l17 17"
              stroke={`url(#${prefix}-sky-grad)`}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <circle
              cx="134"
              cy="80"
              r="21"
              fill={`url(#${prefix}-lens-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="3.5"
            />
            <circle
              cx="134"
              cy="80"
              r="21"
              fill="none"
              stroke="var(--ill-sky-deep)"
              strokeWidth="1.6"
              opacity="0.55"
            />
            <path
              d="M123 72a13 13 0 0 1 11-6"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.92"
            />
            {/* Little question mark spark inside lens */}
            <text
              x="134"
              y="86"
              textAnchor="middle"
              fontSize="16"
              fontWeight="700"
              fill="var(--ill-sky-deep)"
              opacity="0.82"
            >
              ?
            </text>
          </g>

          <Sparkle cx={44} cy={38} size={6} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={52} size={5} fill="var(--ill-pink)" className={styles.pulseSoft} />
          <circle cx="42" cy="112" r="3" fill="var(--ill-sky)" opacity="0.55" />
        </>
      );
  }
}

function renderErrorScene(kind: ErrorIllustrationKind, prefix: string): ReactElement {
  switch (kind) {
    case 'network':
      return (
        <>
          <Cloud x={18} y={40} scale={0.78} fill="var(--ill-glass)" opacity={0.75} />
          <Cloud x={144} y={36} scale={0.68} fill="var(--ill-glass)" opacity={0.7} />

          {/* Main frosted cloud card behind signal */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="46"
              y="36"
              width="128"
              height="86"
              rx="18"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-sky)"
              strokeWidth="1.6"
              strokeOpacity="0.34"
            />
            {/* Disconnected signal waves */}
            <path
              d="M78 65a45 45 0 0 1 64 0"
              fill="none"
              stroke="var(--ill-sky)"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.48"
            />
            <path
              d="M89 75a30 30 0 0 1 42 0"
              fill="none"
              stroke="var(--ill-sky-deep)"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.52"
            />
            <circle cx="110" cy="83" r="3.2" fill="var(--ill-sky-deep)" opacity="0.58" />
            {/* Diagonal slash over Wi-Fi */}
            <line
              x1="78"
              y1="50"
              x2="142"
              y2="86"
              stroke={`url(#${prefix}-coral-grad)`}
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.88"
            />

            {/* Left disconnected cable + plug */}
            <path
              d="M46 102h28"
              stroke="var(--ill-ink-soft)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <rect
              x="72"
              y="92"
              width="24"
              height="20"
              rx="6"
              fill={`url(#${prefix}-sky-grad)`}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <path
              d="M96 97h7M96 107h7"
              stroke="var(--ill-sky-deep)"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Right disconnected cable + socket */}
            <path
              d="M146 102h28"
              stroke="var(--ill-ink-soft)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <rect
              x="124"
              y="92"
              width="24"
              height="20"
              rx="6"
              fill="var(--ill-glass)"
              stroke="var(--ill-sky-deep)"
              strokeWidth="2"
            />
            <circle cx="136" cy="102" r="3" fill="var(--ill-coral)" opacity="0.7" />
          </g>

          {/* Little spark gap between plug and socket */}
          <g className={styles.pulseSoft}>
            <path
              d="M110 89l-3 7 6 1-3 7"
              fill="none"
              stroke="var(--ill-amber)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Coral alert badge */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="166"
              cy="44"
              r="15"
              fill={`url(#${prefix}-coral-grad)`}
              stroke="#ffffff"
              strokeWidth="2.2"
            />
            <path
              d="M166 37v8"
              stroke="#ffffff"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <circle cx="166" cy="50" r="1.9" fill="#ffffff" />
          </g>

          <Sparkle cx={36} cy={86} size={5} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <circle cx="182" cy="96" r="3.5" fill="var(--ill-coral)" opacity="0.45" />
        </>
      );

    case 'timeout':
      return (
        <>
          <Cloud x={20} y={42} scale={0.78} fill="var(--ill-glass)" opacity={0.76} />
          <Cloud x={146} y={46} scale={0.7} fill="var(--ill-glass)" opacity={0.72} />

          {/* Clock halo ring */}
          <circle
            cx="110"
            cy="78"
            r="52"
            fill="none"
            stroke="var(--ill-amber)"
            strokeWidth="2"
            strokeDasharray="6 6"
            opacity="0.42"
          />
          <circle cx="110" cy="78" r="42" fill={`url(#${prefix}-glass-grad)`} stroke="var(--ill-glass-stroke)" strokeWidth="2.2" filter={`url(#${prefix}-shadow)`} />

          {/* Hourglass */}
          <g className={styles.floatSlow}>
            <rect x="88" y="46" width="44" height="7" rx="3.5" fill={`url(#${prefix}-amber-grad)`} />
            <rect x="88" y="103" width="44" height="7" rx="3.5" fill={`url(#${prefix}-amber-grad)`} />
            <path
              d="M94 53h32c0 14-12 20-12 25s12 11 12 25H94c0-14 12-20 12-25S94 67 94 53Z"
              fill="var(--ill-glass)"
              stroke="var(--ill-amber)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Top sand */}
            <path d="M100 62h20c-1 6-6 9-10 12-4-3-9-6-10-12Z" fill="var(--ill-amber)" opacity="0.72" />
            {/* Falling droplet */}
            <line
              x1="110"
              y1="78"
              x2="110"
              y2="92"
              stroke="var(--ill-amber)"
              strokeWidth="2"
              strokeDasharray="2.5 3"
              strokeLinecap="round"
            />
            {/* Bottom sand */}
            <path d="M98 103c2-7 8-10 12-12 4 2 10 5 12 12Z" fill={`url(#${prefix}-amber-grad)`} />
          </g>

          {/* Small clock badge */}
          <g className={styles.floatAlt} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="156"
              cy="46"
              r="14"
              fill={`url(#${prefix}-coral-grad)`}
              stroke="#ffffff"
              strokeWidth="2"
            />
            <path
              d="M156 40v6.5l4.2 2.5"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          <Sparkle cx={44} cy={34} size={6} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={108} size={4.5} fill="var(--ill-sky)" />
        </>
      );

    case 'rate-limited':
      return (
        <>
          <Cloud x={20} y={40} scale={0.74} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={36} scale={0.62} fill="var(--ill-glass)" opacity={0.68} />

          {/* Speed dial glass card */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="48"
              y="36"
              width="124"
              height="88"
              rx="18"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-sky)"
              strokeWidth="1.5"
              strokeOpacity="0.32"
            />
            {/* Gauge arc segments */}
            <path
              d="M72 98a40 40 0 0 1 22-35"
              fill="none"
              stroke="var(--ill-mint)"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M99 60a40 40 0 0 1 24 1"
              fill="none"
              stroke="var(--ill-amber)"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M128 64a40 40 0 0 1 20 34"
              fill="none"
              stroke="var(--ill-coral)"
              strokeWidth="9"
              strokeLinecap="round"
            />
            {/* Gauge needle */}
            <g transform="rotate(52 110 98)">
              <path
                d="M110 98L110 66"
                stroke="var(--ill-ink)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>
            <circle cx="110" cy="98" r="8" fill="var(--ill-glass)" stroke="var(--ill-ink)" strokeWidth="2.6" />
            <circle cx="110" cy="98" r="2.8" fill="var(--ill-coral)" />
          </g>

          {/* Floating pause badge */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="164"
              cy="98"
              r="16"
              fill={`url(#${prefix}-amber-grad)`}
              stroke="#ffffff"
              strokeWidth="2.2"
            />
            <rect x="158" y="91" width="4.2" height="14" rx="2.1" fill="#ffffff" />
            <rect x="165.8" y="91" width="4.2" height="14" rx="2.1" fill="#ffffff" />
          </g>

          <Sparkle cx={40} cy={96} size={5.5} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={40} size={5} fill="var(--ill-coral)" className={styles.pulseSoft} />
        </>
      );

    case 'cf-challenge':
      return (
        <>
          <Cloud x={18} y={48} scale={0.9} fill="var(--ill-glass)" opacity={0.78} />
          <Cloud x={132} y={40} scale={0.85} fill="var(--ill-glass)" opacity={0.74} />

          {/* Protective aura ring */}
          <circle
            cx="110"
            cy="78"
            r="52"
            fill="none"
            stroke="var(--ill-lavender)"
            strokeWidth="2"
            strokeDasharray="6 6"
            opacity="0.45"
          />

          {/* Shield centerpiece */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <path
              d="M110 28l42 15v32c0 28-19 46-42 56-23-10-42-28-42-56V43l42-15Z"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M110 38l32 11.5v25c0 21.5-14 35.5-32 44-18-8.5-32-22.5-32-44v-25L110 38Z"
              fill={`url(#${prefix}-lavender-grad)`}
              opacity="0.28"
            />
            <path
              d="M110 38l32 11.5v25c0 21.5-14 35.5-32 44-18-8.5-32-22.5-32-44v-25L110 38Z"
              fill="none"
              stroke="var(--ill-sky-deep)"
              strokeWidth="1.6"
              opacity="0.45"
              strokeLinejoin="round"
            />
            {/* Lock body inside shield */}
            <path
              d="M100 72v-7a10 10 0 0 1 20 0v7"
              fill="none"
              stroke="var(--ill-sky-deep)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <rect
              x="94"
              y="72"
              width="32"
              height="24"
              rx="6"
              fill={`url(#${prefix}-sky-grad)`}
              stroke="#ffffff"
              strokeWidth="1.8"
            />
            <circle cx="110" cy="82" r="3" fill="#ffffff" />
            <path d="M110 84v5" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          </g>

          <Sparkle cx={48} cy={36} size={6.5} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={172} cy={88} size={5.5} fill="var(--ill-sky)" className={styles.pulseSoft} />
          <Sparkle cx={166} cy={34} size={4.5} fill="var(--ill-lavender)" />
        </>
      );

    case 'not-found':
      return (
        <>
          <Cloud x={22} y={40} scale={0.76} fill="var(--ill-glass)" opacity={0.74} />
          <Cloud x={148} y={36} scale={0.62} fill="var(--ill-glass)" opacity={0.68} />

          {/* Ghost dashed frame */}
          <rect
            x="56"
            y="38"
            width="102"
            height="88"
            rx="16"
            transform="rotate(-7 107 82)"
            fill="var(--ill-coral-soft)"
            stroke="var(--ill-coral)"
            strokeWidth="1.6"
            strokeDasharray="6 4"
            opacity="0.72"
          />

          {/* Main frosted polaroid */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <rect
              x="60"
              y="34"
              width="104"
              height="92"
              rx="16"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2.2"
            />
            <rect x="70" y="44" width="84" height="58" rx="10" fill="var(--ill-coral-soft)" opacity="0.75" />
            {/* 404 bold clean mark */}
            <text
              x="112"
              y="81"
              textAnchor="middle"
              fontSize="26"
              fontWeight="700"
              letterSpacing="1"
              fill="var(--ill-coral)"
              opacity="0.92"
            >
              404
            </text>
            <rect x="82" y="109" width="60" height="6" rx="3" fill="var(--ill-ink-soft)" opacity="0.52" />
          </g>

          <Sparkle cx={42} cy={64} size={6} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={52} size={5.5} fill="var(--ill-coral)" className={styles.pulseSoft} />
          <circle cx="176" cy="108" r="3" fill="var(--ill-sky)" opacity="0.55" />
        </>
      );

    case 'server':
      return (
        <>
          <Cloud x={20} y={42} scale={0.78} fill="var(--ill-glass)" opacity={0.75} />
          <Cloud x={144} y={36} scale={0.68} fill="var(--ill-glass)" opacity={0.7} />

          {/* Stacked frosted-glass server blades */}
          <g filter={`url(#${prefix}-shadow)`}>
            {[0, 1, 2].map((row) => {
              const y = 36 + row * 31;
              return (
                <g key={row}>
                  <rect
                    x="52"
                    y={y}
                    width="116"
                    height="25"
                    rx="9"
                    fill={`url(#${prefix}-glass-grad)`}
                    stroke={row === 1 ? 'var(--ill-coral)' : 'var(--ill-sky)'}
                    strokeWidth="1.5"
                    strokeOpacity={row === 1 ? 0.36 : 0.32}
                  />
                  <rect
                    x="64"
                    y={y + 9}
                    width="48"
                    height="7"
                    rx="3.5"
                    fill={row === 1 ? 'var(--ill-coral-soft)' : 'var(--ill-sky-soft)'}
                  />
                  <circle
                    cx="132"
                    cy={y + 12.5}
                    r="3.2"
                    fill={row === 1 ? 'var(--ill-coral)' : 'var(--ill-mint)'}
                  />
                  <circle
                    cx="143"
                    cy={y + 12.5}
                    r="3.2"
                    fill={row === 2 ? 'var(--ill-amber)' : 'var(--ill-sky)'}
                    opacity="0.72"
                  />
                  <circle cx="154" cy={y + 12.5} r="3.2" fill="var(--ill-ink-soft)" opacity="0.38" />
                </g>
              );
            })}
          </g>

          {/* Rounded alert triangle badge */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <path
              d="M166 28l18 30a4 4 0 0 1-3.4 6h-29.2a4 4 0 0 1-3.4-6l18-30Z"
              fill={`url(#${prefix}-amber-grad)`}
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M166 42v9" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="166" cy="56.5" r="1.9" fill="#ffffff" />
          </g>

          <Sparkle cx={40} cy={108} size={5} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <circle cx="42" cy="36" r="3" fill="var(--ill-sky)" opacity="0.55" />
        </>
      );

    case 'parse':
      return (
        <>
          <Cloud x={20} y={40} scale={0.72} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={38} scale={0.65} fill="var(--ill-glass)" opacity={0.68} />

          {/* Frosted search query bar card */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="44"
              y="46"
              width="132"
              height="70"
              rx="18"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-sky)"
              strokeWidth="1.5"
              strokeOpacity="0.32"
            />
            {/* Tag chips inside */}
            <rect x="58" y="62" width="38" height="16" rx="8" fill="var(--ill-sky-soft)" />
            <rect x="66" y="68" width="22" height="4" rx="2" fill="var(--ill-sky-deep)" opacity="0.55" />

            <rect
              x="102"
              y="62"
              width="58"
              height="16"
              rx="8"
              fill="var(--ill-coral-soft)"
              stroke="var(--ill-coral)"
              strokeWidth="1.2"
            />
            <rect x="112" y="68" width="36" height="4" rx="2" fill="var(--ill-coral)" opacity="0.7" />
            {/* Squiggle syntax underline */}
            <path
              d="M104 86q4-4 8 0t8 0 8 0 8 0 8 0 8 0"
              fill="none"
              stroke="var(--ill-coral)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect x="58" y="96" width="66" height="5" rx="2.5" fill="var(--ill-ink-soft)" opacity="0.45" />
          </g>

          {/* Floating coral ? badge */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="162"
              cy="44"
              r="15"
              fill={`url(#${prefix}-coral-grad)`}
              stroke="#ffffff"
              strokeWidth="2.2"
            />
            <text x="162" y="50" textAnchor="middle" fontSize="17" fontWeight="700" fill="#ffffff">
              ?
            </text>
          </g>

          <Sparkle cx={40} cy={38} size={5.5} fill="var(--ill-lavender)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={108} size={5} fill="var(--ill-amber)" className={styles.pulseSoft} />
        </>
      );

    case 'storage':
      return (
        <>
          <Cloud x={20} y={40} scale={0.74} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={38} scale={0.62} fill="var(--ill-glass)" opacity={0.68} />

          {/* Database stacked cylinder */}
          <g filter={`url(#${prefix}-shadow)`}>
            <path
              d="M66 56v52c0 10 20 18 44 18s44-8 44-18V56Z"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-lavender)"
              strokeWidth="1.8"
              strokeOpacity="0.58"
            />
            <path
              d="M66 74c0 10 20 18 44 18s44-8 44-18"
              fill="none"
              stroke="var(--ill-lavender)"
              strokeWidth="2"
              opacity="0.52"
            />
            <path
              d="M66 92c0 10 20 18 44 18s44-8 44-18"
              fill="none"
              stroke="var(--ill-lavender)"
              strokeWidth="2"
              opacity="0.46"
            />
            <ellipse
              cx="110"
              cy="56"
              rx="44"
              ry="16"
              fill={`url(#${prefix}-lavender-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2"
              opacity="0.88"
            />
            <ellipse cx="110" cy="54" rx="26" ry="7" fill="#ffffff" opacity="0.34" />
          </g>

          {/* Status alert badge */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="154"
              cy="104"
              r="16"
              fill={`url(#${prefix}-coral-grad)`}
              stroke="#ffffff"
              strokeWidth="2.2"
            />
            <path d="M154 97v8" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="154" cy="110" r="1.9" fill="#ffffff" />
          </g>

          <Sparkle cx={44} cy={48} size={6} fill="var(--ill-lavender)" className={styles.pulseSoft} />
          <circle cx="48" cy="108" r="3.5" fill="var(--ill-sky)" opacity="0.55" />
        </>
      );

    case 'download':
      return (
        <>
          <Cloud x={20} y={40} scale={0.72} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={36} scale={0.62} fill="var(--ill-glass)" opacity={0.68} />

          {/* Tilted tray */}
          <g filter={`url(#${prefix}-shadow)`}>
            <path
              d="M52 84a12 12 0 0 1 12-12h92a12 12 0 0 1 12 12l-6 28a14 14 0 0 1-14 12H72a14 14 0 0 1-14-12l-6-28Z"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2.2"
            />
            {/* Interrupted progress bar */}
            <rect x="74" y="100" width="72" height="8" rx="4" fill="var(--ill-coral-soft)" />
            <rect x="74" y="100" width="40" height="8" rx="4" fill={`url(#${prefix}-coral-grad)`} />
          </g>

          {/* Floating downward arrow */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="110"
              cy="56"
              r="22"
              fill="var(--ill-glass)"
              stroke="var(--ill-glass-stroke)"
              strokeWidth="2.2"
            />
            <path
              d="M110 44v19m0 0-8-8m8 8 8-8"
              fill="none"
              stroke="var(--ill-sky-deep)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Small X error badge */}
          <g className={styles.floatAlt} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="154"
              cy="52"
              r="14"
              fill={`url(#${prefix}-coral-grad)`}
              stroke="#ffffff"
              strokeWidth="2"
            />
            <path
              d="M149 47l10 10m0-10-10 10"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>

          <Sparkle cx={44} cy={56} size={5.5} fill="var(--ill-amber)" className={styles.pulseSoft} />
        </>
      );

    case 'config':
      return (
        <>
          <Cloud x={20} y={40} scale={0.72} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={36} scale={0.62} fill="var(--ill-glass)" opacity={0.68} />

          {/* Settings glass card */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="48"
              y="36"
              width="124"
              height="88"
              rx="18"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-sky)"
              strokeWidth="1.5"
              strokeOpacity="0.32"
            />
            {/* Toggle row 1 */}
            <rect x="64" y="54" width="44" height="6" rx="3" fill="var(--ill-ink-soft)" opacity="0.52" />
            <rect x="122" y="48" width="34" height="18" rx="9" fill={`url(#${prefix}-sky-grad)`} />
            <circle cx="147" cy="57" r="6.5" fill="#ffffff" />
            {/* Toggle row 2 */}
            <rect x="64" y="79" width="38" height="6" rx="3" fill="var(--ill-ink-soft)" opacity="0.52" />
            <rect x="122" y="73" width="34" height="18" rx="9" fill="var(--ill-coral-soft)" stroke="var(--ill-coral)" strokeWidth="1.2" />
            <circle cx="131" cy="82" r="6.5" fill={`url(#${prefix}-coral-grad)`} />
            {/* Bottom bar */}
            <rect x="64" y="102" width="60" height="6" rx="3" fill="var(--ill-sky-soft)" />
          </g>

          {/* Floating gear badge */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="166"
              cy="102"
              r="18"
              fill={`url(#${prefix}-amber-grad)`}
              stroke="#ffffff"
              strokeWidth="2.2"
            />
            <circle cx="166" cy="102" r="6" fill="none" stroke="#ffffff" strokeWidth="2.8" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect
                key={deg}
                x="164.4"
                y="91"
                width="3.2"
                height="4.6"
                rx="1.2"
                fill="#ffffff"
                transform={`rotate(${deg} 166 102)`}
              />
            ))}
          </g>

          <Sparkle cx={40} cy={36} size={5.5} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={38} size={5} fill="var(--ill-lavender)" className={styles.pulseSoft} />
        </>
      );

    case 'image-load':
    default:
      return (
        <>
          <g transform="rotate(-3 110 80)" filter={`url(#${prefix}-shadow)`}>
            <rect
              x="54"
              y="34"
              width="112"
              height="92"
              rx="16"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-coral)"
              strokeWidth="1.5"
              strokeOpacity="0.3"
            />
            <rect x="64" y="44" width="92" height="60" rx="10" fill="var(--ill-coral-soft)" opacity="0.78" />
            {/* Faded landscape hint */}
            <circle cx="88" cy="64" r="7" fill="var(--ill-coral)" opacity="0.38" />
            <path
              d="M70 96l20-18 14 12 15-16 24 22"
              fill="none"
              stroke="var(--ill-coral)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.52"
            />
            {/* Soft crack line with crisp edge contrast */}
            <path
              d="M114 44l-8 18 10 9-9 21"
              fill="none"
              stroke="#ffffff"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.95"
            />
            <path
              d="M114 44l-8 18 10 9-9 21"
              fill="none"
              stroke="var(--ill-coral)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.72"
            />
            <rect x="78" y="111" width="64" height="5" rx="2.5" fill="var(--ill-ink-soft)" opacity="0.45" />
          </g>

          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="162"
              cy="40"
              r="14"
              fill={`url(#${prefix}-coral-grad)`}
              stroke="#ffffff"
              strokeWidth="2.2"
            />
            <path d="M162 34v7" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="162" cy="45.5" r="1.8" fill="#ffffff" />
          </g>

          <Sparkle cx={44} cy={52} size={5.5} fill="var(--ill-amber)" className={styles.pulseSoft} />
        </>
      );
  }
}

function renderLoadingScene(kind: LoadingIllustrationKind, prefix: string): ReactElement {
  switch (kind) {
    case 'loading-verify':
      return (
        <>
          <Cloud x={18} y={44} scale={0.82} fill="var(--ill-glass)" opacity={0.76} />
          <Cloud x={144} y={36} scale={0.72} fill="var(--ill-glass)" opacity={0.72} />

          {/* Outer rotating verification arc */}
          <g className={styles.spinSlow}>
            <circle
              cx="110"
              cy="76"
              r="54"
              fill="none"
              stroke="var(--ill-lavender)"
              strokeWidth="2.4"
              strokeDasharray="18 12 6 12"
              strokeLinecap="round"
              opacity="0.6"
            />
          </g>
          <g className={styles.spinReverse}>
            <circle
              cx="110"
              cy="76"
              r="46"
              fill="none"
              stroke="var(--ill-sky)"
              strokeWidth="1.6"
              strokeDasharray="6 10"
              strokeLinecap="round"
              opacity="0.48"
            />
          </g>

          {/* Shield centerpiece */}
          <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
            <path
              d="M110 34l36 13v27c0 24-16 40-36 48-20-8-36-24-36-48V47l36-13Z"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-lavender)"
              strokeWidth="1.8"
              strokeOpacity="0.55"
              strokeLinejoin="round"
            />
            <path
              d="M110 42l28 10v22c0 18-12 30-28 37-16-7-28-19-28-37V52l28-10Z"
              fill={`url(#${prefix}-lavender-grad)`}
              opacity="0.22"
            />
            {/* Keyhole / scanning ring */}
            <circle cx="110" cy="74" r="14" fill="var(--ill-glass)" stroke="var(--ill-lavender)" strokeWidth="2" />
            <circle cx="110" cy="74" r="6" fill={`url(#${prefix}-lavender-grad)`} className={styles.pulseSoft} />
            {/* Scanning pill */}
            <rect
              x="92"
              y="96"
              width="36"
              height="6"
              rx="3"
              fill="var(--ill-lavender-soft)"
            />
            <rect
              x="98"
              y="96"
              width="14"
              height="6"
              rx="3"
              fill="var(--ill-lavender)"
              className={styles.progressSweep}
            />
          </g>

          <Sparkle cx={44} cy={36} size={6} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={92} size={5.5} fill="var(--ill-sky)" className={styles.pulseSoft} />
        </>
      );

    case 'loading-favorites':
      return (
        <>
          <Cloud x={24} y={42} scale={0.72} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={36} scale={0.62} fill="var(--ill-glass)" opacity={0.68} />

          {/* Orbiting ring */}
          <g className={styles.spinSlow}>
            <circle
              cx="110"
              cy="78"
              r="52"
              fill="none"
              stroke="var(--ill-pink)"
              strokeWidth="2"
              strokeDasharray="16 14 4 14"
              strokeLinecap="round"
              opacity="0.46"
            />
          </g>

          {/* Frosted rose polaroid */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="66"
              y="34"
              width="88"
              height="92"
              rx="16"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-pink)"
              strokeWidth="1.5"
              strokeOpacity="0.34"
            />
            <rect x="76" y="44" width="68" height="58" rx="11" fill="var(--ill-pink-soft)" opacity="0.72" />
            <g className={styles.pulseSoft}>
              <path
                d="M110 53l5.6 11.4 12.6 1.8-9.1 8.9 2.2 12.5-11.3-5.9-11.3 5.9 2.2-12.5-9.1-8.9 12.6-1.8Z"
                fill={`url(#${prefix}-pink-grad)`}
              />
            </g>
            {/* Shimmer bar */}
            <rect x="82" y="109" width="56" height="6" rx="3" fill="var(--ill-pink-soft)" />
            <rect
              x="88"
              y="109"
              width="24"
              height="6"
              rx="3"
              fill="var(--ill-pink)"
              opacity="0.6"
              className={styles.progressSweep}
            />
          </g>

          <Sparkle cx={44} cy={60} size={6} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={174} cy={46} size={5.5} fill="var(--ill-pink)" className={styles.pulseSoft} />
          <Sparkle cx={170} cy={104} size={4.5} fill="var(--ill-lavender)" className={styles.pulseSoft} />
        </>
      );

    case 'loading-follows':
      return (
        <>
          <Cloud x={20} y={36} scale={0.72} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={42} scale={0.66} fill="var(--ill-glass)" opacity={0.68} />

          {/* Stacked back feed card */}
          <rect
            x="56"
            y="44"
            width="108"
            height="72"
            rx="15"
            transform="rotate(-5 110 80)"
            fill="var(--ill-lavender-soft)"
            stroke="var(--ill-glass-stroke)"
            strokeWidth="1.6"
          />

          {/* Main frosted feed card */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="54"
              y="38"
              width="112"
              height="84"
              rx="16"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-lavender)"
              strokeWidth="1.5"
              strokeOpacity="0.34"
            />
            {/* Pulsing avatar */}
            <circle cx="80" cy="64" r="13" fill="var(--ill-lavender-soft)" className={styles.pulseSoft} />
            <circle cx="80" cy="61" r="4.8" fill={`url(#${prefix}-lavender-grad)`} />
            <path d="M71 73a9.5 9.5 0 0 1 18 0" fill={`url(#${prefix}-lavender-grad)`} opacity="0.78" />
            {/* Shimmering title lines */}
            <rect
              x="101"
              y="56"
              width="48"
              height="6"
              rx="3"
              fill="var(--ill-lavender)"
              opacity="0.48"
              className={styles.shimmerBar}
            />
            <rect
              x="101"
              y="67"
              width="34"
              height="5"
              rx="2.5"
              fill="var(--ill-sky)"
              opacity="0.38"
              className={styles.shimmerBar}
            />

            {/* Wave thumbnail slots */}
            <rect
              x="68"
              y="87"
              width="26"
              height="24"
              rx="6"
              fill="var(--ill-sky-soft)"
              className={styles.cardWaveA}
            />
            <rect
              x="98"
              y="87"
              width="26"
              height="24"
              rx="6"
              fill="var(--ill-lavender-soft)"
              className={styles.cardWaveB}
            />
            <rect
              x="128"
              y="87"
              width="26"
              height="24"
              rx="6"
              fill="var(--ill-pink-soft)"
              className={styles.cardWaveC}
            />
          </g>

          <Sparkle cx={44} cy={46} size={5.5} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={44} size={5} fill="var(--ill-lavender)" className={styles.pulseSoft} />
        </>
      );

    case 'loading-downloads':
      return (
        <>
          <Cloud x={22} y={38} scale={0.72} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={38} scale={0.62} fill="var(--ill-glass)" opacity={0.68} />

          {/* Folder back */}
          <g filter={`url(#${prefix}-shadow)`}>
            <path
              d="M54 74a12 12 0 0 1 12-12h22l10 10h56a12 12 0 0 1 12 12v32a14 14 0 0 1-14 14H68a14 14 0 0 1-14-14V74Z"
              fill={`url(#${prefix}-sky-grad)`}
              opacity="0.92"
            />
            {/* Front frosted glass pocket */}
            <path
              d="M48 90a12 12 0 0 1 12-12h100a12 12 0 0 1 12 12l-5 28a14 14 0 0 1-14 12H67a14 14 0 0 1-14-12l-5-28Z"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-sky)"
              strokeWidth="1.6"
              strokeOpacity="0.38"
            />
            {/* Progress pill track */}
            <rect x="76" y="100" width="68" height="8" rx="4" fill="var(--ill-sky-soft)" />
            <rect
              x="92"
              y="100"
              width="28"
              height="8"
              rx="4"
              fill={`url(#${prefix}-sky-grad)`}
              className={styles.progressSweep}
            />
          </g>

          {/* Animated floating down arrow badge */}
          <g className={styles.bobFast} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="110"
              cy="48"
              r="18"
              fill="var(--ill-glass)"
              stroke="var(--ill-sky)"
              strokeWidth="1.6"
              strokeOpacity="0.4"
            />
            <path
              d="M110 38v16m0 0-6.5-6.5m6.5 6.5 6.5-6.5"
              fill="none"
              stroke="var(--ill-sky-deep)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          <Sparkle cx={44} cy={56} size={5.5} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={176} cy={56} size={5} fill="var(--ill-pink)" className={styles.pulseSoft} />
        </>
      );

    case 'loading-settings':
      return (
        <>
          <Cloud x={20} y={40} scale={0.72} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={148} y={36} scale={0.62} fill="var(--ill-glass)" opacity={0.68} />

          {/* Frosted settings card */}
          <g filter={`url(#${prefix}-shadow)`}>
            <rect
              x="48"
              y="36"
              width="124"
              height="88"
              rx="18"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-sky)"
              strokeWidth="1.5"
              strokeOpacity="0.32"
            />
            <rect
              x="64"
              y="54"
              width="44"
              height="6"
              rx="3"
              fill="var(--ill-sky)"
              opacity="0.38"
              className={styles.shimmerBar}
            />
            <rect x="122" y="48" width="34" height="18" rx="9" fill={`url(#${prefix}-sky-grad)`} />
            <circle cx="147" cy="57" r="6.5" fill="#ffffff" />

            <rect
              x="64"
              y="79"
              width="38"
              height="6"
              rx="3"
              fill="var(--ill-lavender)"
              opacity="0.42"
              className={styles.shimmerBar}
            />
            <rect x="122" y="73" width="34" height="18" rx="9" fill="var(--ill-sky-soft)" />
            <circle cx="131" cy="82" r="6.5" fill="#ffffff" />

            <rect x="64" y="102" width="60" height="6" rx="3" fill="var(--ill-sky-soft)" />
            <rect
              x="76"
              y="102"
              width="24"
              height="6"
              rx="3"
              fill="var(--ill-sky)"
              opacity="0.58"
              className={styles.progressSweep}
            />
          </g>

          {/* Slowly rotating sky gear badge */}
          <g className={styles.spinSlow} filter={`url(#${prefix}-shadow)`}>
            <circle
              cx="166"
              cy="102"
              r="18"
              fill={`url(#${prefix}-sky-grad)`}
              stroke="#ffffff"
              strokeWidth="2.2"
            />
            <circle cx="166" cy="102" r="5.8" fill="none" stroke="#ffffff" strokeWidth="2.6" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect
                key={deg}
                x="164.4"
                y="91"
                width="3.2"
                height="4.4"
                rx="1.2"
                fill="#ffffff"
                transform={`rotate(${deg} 166 102)`}
              />
            ))}
          </g>

          <Sparkle cx={40} cy={38} size={5.5} fill="var(--ill-amber)" className={styles.pulseSoft} />
        </>
      );

    case 'loading-daily':
      return (
        <>
          <Cloud x={18} y={38} scale={0.78} fill="var(--ill-glass)" opacity={0.72} />
          <Cloud x={152} y={48} scale={0.68} fill="var(--ill-glass)" opacity={0.74} />

          {/* Arched window frame */}
          <g filter={`url(#${prefix}-shadow)`}>
            <path
              d="M54 124V72a56 56 0 0 1 112 0v52a10 10 0 0 1-10 10H64a10 10 0 0 1-10-10Z"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-amber)"
              strokeWidth="1.6"
              strokeOpacity="0.34"
            />
            <path
              d="M64 118V72a46 46 0 0 1 92 0v46a6 6 0 0 1-6 6H70a6 6 0 0 1-6-6Z"
              fill={`url(#${prefix}-sunset-grad)`}
            />
            {/* Rising softly pulsing sun */}
            <g className={styles.pulseSoft}>
              <circle cx="110" cy="76" r="24" fill="#fff7e2" opacity="0.5" />
              <circle cx="110" cy="76" r="14" fill="#fff9ed" opacity="0.96" />
            </g>
            {/* Layered horizon hills */}
            <path
              d="M64 103q23-14 46-3t46-5v23a6 6 0 0 1-6 6H70a6 6 0 0 1-6-6Z"
              fill="var(--ill-sky)"
              opacity="0.42"
            />
            <rect
              x="46"
              y="122"
              width="128"
              height="9"
              rx="4.5"
              fill="var(--ill-glass)"
              stroke="var(--ill-glass-stroke)"
              strokeWidth="1.5"
            />
          </g>

          <g className={styles.driftX}>
            <Cloud x={66} y={64} scale={0.72} fill="#ffffff" opacity={0.92} />
          </g>
          <Sparkle cx={42} cy={62} size={6} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={180} cy={36} size={5.5} fill="var(--ill-sky)" className={styles.pulseSoft} />
        </>
      );

    case 'loading-gallery':
    default:
      return (
        <>
          <Cloud x={18} y={40} scale={0.74} fill="var(--ill-glass)" opacity={0.74} />
          <Cloud x={148} y={34} scale={0.64} fill="var(--ill-glass)" opacity={0.7} />

          {/* Subtle orbiting dashed track */}
          <g className={styles.spinSlow}>
            <circle
              cx="110"
              cy="78"
              r="58"
              fill="none"
              stroke="var(--ill-sky)"
              strokeWidth="1.8"
              strokeDasharray="10 14"
              strokeLinecap="round"
              opacity="0.38"
            />
          </g>

          {/* Left floating gallery card */}
          <g className={styles.cardWaveA} filter={`url(#${prefix}-shadow)`}>
            <rect
              x="38"
              y="56"
              width="48"
              height="62"
              rx="11"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-sky)"
              strokeWidth="1.4"
              strokeOpacity="0.3"
            />
            <rect x="44" y="62" width="36" height="36" rx="7" fill="var(--ill-lavender-soft)" />
            <circle cx="56" cy="74" r="4.5" fill="var(--ill-lavender)" opacity="0.72" />
            <path
              d="M44 92l10-10 8 7 8-8 10 11v6H44Z"
              fill="var(--ill-lavender)"
              opacity="0.36"
            />
            <rect x="44" y="103" width="24" height="5" rx="2.5" fill="var(--ill-ink-soft)" opacity="0.45" />
          </g>

          {/* Right floating gallery card */}
          <g className={styles.cardWaveC} filter={`url(#${prefix}-shadow)`}>
            <rect
              x="134"
              y="52"
              width="48"
              height="62"
              rx="11"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-pink)"
              strokeWidth="1.4"
              strokeOpacity="0.3"
            />
            <rect x="140" y="58" width="36" height="36" rx="7" fill="var(--ill-pink-soft)" />
            <circle cx="164" cy="70" r="4.5" fill="var(--ill-pink)" opacity="0.64" />
            <path
              d="M140 88l11-9 8 6 8-7 9 10v6h-36Z"
              fill="var(--ill-pink)"
              opacity="0.34"
            />
            <rect x="140" y="99" width="22" height="5" rx="2.5" fill="var(--ill-ink-soft)" opacity="0.45" />
          </g>

          {/* Center hero floating card */}
          <g className={styles.cardWaveB} filter={`url(#${prefix}-shadow)`}>
            <rect
              x="76"
              y="32"
              width="68"
              height="86"
              rx="14"
              fill={`url(#${prefix}-glass-grad)`}
              stroke="var(--ill-sky)"
              strokeWidth="1.6"
              strokeOpacity="0.38"
            />
            <rect x="84" y="40" width="52" height="50" rx="9" fill={`url(#${prefix}-sunset-grad)`} />
            <circle cx="122" cy="54" r="7" fill="#fff9ea" opacity="0.94" />
            <path
              d="M84 82q14-14 26-3t26-9v12a7 7 0 0 1-7 7H91a7 7 0 0 1-7-7Z"
              fill="var(--ill-sky)"
              opacity="0.48"
            />
            {/* Shimmer progress pill inside center card */}
            <rect x="84" y="98" width="52" height="8" rx="4" fill="var(--ill-sky-soft)" />
            <rect
              x="98"
              y="98"
              width="20"
              height="8"
              rx="4"
              fill={`url(#${prefix}-sky-grad)`}
              className={styles.progressSweep}
            />
          </g>

          <Sparkle cx={56} cy={34} size={6.5} fill="var(--ill-amber)" className={styles.pulseSoft} />
          <Sparkle cx={168} cy={30} size={5} fill="var(--ill-pink)" className={styles.pulseSoft} />
          <Sparkle cx={184} cy={104} size={4.5} fill="var(--ill-sky)" className={styles.pulseSoft} />
        </>
      );
  }
}

export interface LoadingIllustrationProps {
  kind?: LoadingIllustrationKind;
  compact?: boolean;
}

export function LoadingIllustration({
  kind = 'loading-gallery',
  compact = false
}: LoadingIllustrationProps): ReactElement {
  const id = useId().replace(/:/g, '');
  const prefix = `load-${id}`;
  const tone = resolveLoadingTone(kind);
  return (
    <span
      className={compact ? `${styles.root} ${styles.compact}` : styles.root}
      aria-hidden="true"
    >
      <svg className={styles.svg} viewBox="0 0 220 160" role="presentation" focusable="false">
        <SharedDefs prefix={prefix} tone={tone} />
        <BackdropBlobs prefix={prefix} />
        {renderLoadingScene(kind, prefix)}
      </svg>
    </span>
  );
}

export interface EmptyIllustrationProps {
  kind?: EmptyIllustrationKind;
  compact?: boolean;
}

export function EmptyIllustration({
  kind = 'empty-results',
  compact = false
}: EmptyIllustrationProps): ReactElement {
  const id = useId().replace(/:/g, '');
  const prefix = `empty-${id}`;
  const tone = resolveEmptyTone(kind);
  return (
    <span
      className={compact ? `${styles.root} ${styles.compact}` : styles.root}
      aria-hidden="true"
    >
      <svg className={styles.svg} viewBox="0 0 220 160" role="presentation" focusable="false">
        <SharedDefs prefix={prefix} tone={tone} />
        <BackdropBlobs prefix={prefix} />
        {renderEmptyScene(kind, prefix)}
      </svg>
    </span>
  );
}

export interface ErrorIllustrationProps {
  kind: ErrorIllustrationKind;
  /** Compact size for inline overlay cards (`DetailOverlay`) or footer bars */
  size?: 'default' | 'compact' | 'inline';
}

export function ErrorIllustration({
  kind,
  size = 'default'
}: ErrorIllustrationProps): ReactElement {
  const id = useId().replace(/:/g, '');
  const prefix = `err-${id}`;
  const tone = resolveErrorTone(kind);
  const className =
    size === 'compact'
      ? `${styles.root} ${styles.compact}`
      : size === 'inline'
        ? `${styles.root} ${styles.inlineCompact}`
        : styles.root;

  return (
    <span className={className} aria-hidden="true">
      <svg className={styles.svg} viewBox="0 0 220 160" role="presentation" focusable="false">
        <SharedDefs prefix={prefix} tone={tone} />
        <BackdropBlobs prefix={prefix} />
        {renderErrorScene(kind, prefix)}
      </svg>
    </span>
  );
}
