import type { ReactElement } from 'react';
import { useId } from 'react';

import styles from './DownloadCoverIllustration.module.css';

export type DownloadCoverVariant = 'missing' | 'failed' | 'pending';

export interface DownloadCoverIllustrationProps {
  variant: DownloadCoverVariant;
}

/** 4-point star sparkle accent matching StateIllustration */
function Sparkle({
  cx,
  cy,
  size,
  fill,
  className
}: {
  cx: number;
  cy: number;
  size: number;
  fill: string;
  className?: string;
}): ReactElement {
  const k = size * 0.28;
  const d = `M${cx} ${cy - size} Q${cx + k} ${cy - k} ${cx + size} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + size} Q${cx - k} ${cy + k} ${cx - size} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - size}Z`;
  return <path d={d} fill={fill} className={className} />;
}

/** Soft rounded puffy cloud matching StateIllustration */
function Cloud({
  x,
  y,
  scale = 1,
  opacity = 0.72
}: {
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
}): ReactElement {
  return (
    <path
      d="M12 28h34a9 9 0 0 0 1-17.94A12 12 0 0 0 24.4 8.2 9.5 9.5 0 0 0 12 28Z"
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="var(--cov-cloud)"
      opacity={opacity}
    />
  );
}

/**
 * 16:10 下载卡片封面插画（与 StateIllustration 同系柔和玻璃插画风格，零外链）。
 * - missing：有记录但源文件已移动、删除或无法打开
 * - failed：下载失败且暂无可用预览图
 * - pending：排队 / 下载 / 暂停中，暂无预览图
 */
export function DownloadCoverIllustration({
  variant
}: DownloadCoverIllustrationProps): ReactElement {
  const rawId = useId();
  const prefix = `dl-cov-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <div className={styles.root} data-variant={variant} aria-hidden="true">
      <svg
        className={styles.svg}
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`${prefix}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--cov-bg-a)" />
            <stop offset="54%" stopColor="var(--cov-bg-b)" />
            <stop offset="100%" stopColor="var(--cov-bg-c)" />
          </linearGradient>
          <radialGradient id={`${prefix}-glow`} cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="var(--cov-glow)" stopOpacity="0.88" />
            <stop offset="70%" stopColor="var(--cov-glow)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--cov-glow)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${prefix}-orb`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--cov-orb)" stopOpacity="0.62" />
            <stop offset="100%" stopColor="var(--cov-orb)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${prefix}-card`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--cov-card)" />
            <stop offset="100%" stopColor="var(--cov-card-alt)" />
          </linearGradient>
          <linearGradient id={`${prefix}-scene`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--cov-scene-a)" />
            <stop offset="100%" stopColor="var(--cov-scene-b)" />
          </linearGradient>
          <linearGradient id={`${prefix}-badge`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--cov-badge-a)" />
            <stop offset="100%" stopColor="var(--cov-badge-b)" />
          </linearGradient>
          <filter id={`${prefix}-shadow`} x="-25%" y="-25%" width="150%" height="160%">
            <feDropShadow
              dx="0"
              dy="8"
              stdDeviation="8"
              floodColor="var(--cov-shadow)"
              floodOpacity="0.9"
            />
          </filter>
          <clipPath id={`${prefix}-inner-clip`}>
            <rect x="111" y="45" width="98" height="72" rx="10" />
          </clipPath>
        </defs>

        {/* Soft atmospheric background */}
        <rect width="320" height="200" fill={`url(#${prefix}-bg)`} />
        <ellipse cx="160" cy="96" rx="126" ry="78" fill={`url(#${prefix}-glow)`} />
        <ellipse cx="250" cy="46" rx="64" ry="44" fill={`url(#${prefix}-orb)`} />

        {/* Subtle decorative dot grid */}
        <g fill="var(--cov-accent)" opacity="0.22">
          <circle cx="46" cy="54" r="2.2" />
          <circle cx="58" cy="54" r="1.6" />
          <circle cx="268" cy="146" r="2.2" />
          <circle cx="256" cy="146" r="1.6" />
        </g>

        {/* Gentle drifting clouds */}
        <g className={styles.driftSlow}>
          <Cloud x={18} y={96} scale={0.95} opacity={0.78} />
        </g>
        <g className={styles.driftAlt}>
          <Cloud x={238} y={58} scale={0.78} opacity={0.72} />
        </g>

        {/* Ground soft shadow */}
        <ellipse cx="160" cy="154" rx="70" ry="8" fill="var(--cov-shadow)" opacity="0.48" />

        {variant === 'missing' ? (
          <MissingScene prefix={prefix} />
        ) : variant === 'failed' ? (
          <FailedScene prefix={prefix} />
        ) : (
          <PendingScene prefix={prefix} />
        )}
      </svg>
    </div>
  );
}

/** 有记录但源文件丢失 / 已移动 / 无法打开：倾斜空相框 + 背后文件夹 + 折角虚线 + 问号徽章 */
function MissingScene({ prefix }: { prefix: string }): ReactElement {
  return (
    <>
      {/* Subtle peeking folder behind the polaroid frame */}
      <g transform="translate(-6 4) rotate(-8 134 104)" opacity="0.9">
        <path
          d="M84 68a10 10 0 0 1 10-10h24l8 9h44a10 10 0 0 1 10 10v52a10 10 0 0 1-10 10H94a10 10 0 0 1-10-10V68Z"
          fill="var(--cov-folder)"
          stroke="var(--cov-card-stroke)"
          strokeWidth="1.6"
        />
        <rect
          x="92"
          y="78"
          width="80"
          height="50"
          rx="7"
          fill="var(--cov-card)"
          opacity="0.52"
        />
      </g>

      {/* Main frosted photo frame with gentle float */}
      <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
        <g transform="rotate(4 162 94)">
          {/* Photo card base */}
          <rect
            x="100"
            y="34"
            width="120"
            height="108"
            rx="16"
            fill={`url(#${prefix}-card)`}
            stroke="var(--cov-card-stroke)"
            strokeWidth="2"
          />

          {/* Recessed inner picture window */}
          <rect
            x="111"
            y="45"
            width="98"
            height="72"
            rx="10"
            fill={`url(#${prefix}-scene)`}
            stroke="var(--cov-dash)"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          {/* Faded ghost landscape inside missing frame */}
          <g clipPath={`url(#${prefix}-inner-clip)`} opacity="0.62">
            <circle cx="136" cy="68" r="9.5" fill="var(--cov-sun)" opacity="0.82" />
            <path
              d="M108 118l28-30 19 19 17-20 40 31H108Z"
              fill="var(--cov-hill-a)"
              opacity="0.65"
            />
            <path
              d="M144 118l26-26 39 26h-65Z"
              fill="var(--cov-hill-b)"
              opacity="0.55"
            />
            {/* Delicate diagonal fracture line suggesting missing source */}
            <path
              d="M158 44l-8 22 11 10-9 20 8 22"
              stroke="var(--cov-card)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.92"
            />
          </g>

          {/* Polaroid caption bar placeholders */}
          <rect x="122" y="126" width="50" height="5" rx="2.5" fill="var(--cov-ink-soft)" />
          <rect x="178" y="126" width="18" height="5" rx="2.5" fill="var(--cov-accent)" opacity="0.45" />
        </g>
      </g>

      {/* Floating missing-file badge */}
      <g transform="translate(208 102)">
        <g className={styles.floatAlt} filter={`url(#${prefix}-shadow)`}>
          <circle
            cx="18"
            cy="18"
            r="18"
            fill={`url(#${prefix}-badge)`}
            stroke="var(--cov-card-stroke)"
            strokeWidth="2"
          />
          <path
            d="M13.8 14.3a4.4 4.4 0 0 1 8.4 1.6c0 2.8-4.2 3.1-4.2 5.9"
            stroke="#ffffff"
            strokeWidth="2.7"
            strokeLinecap="round"
          />
          <circle cx="18" cy="25.8" r="1.7" fill="#ffffff" />
        </g>
      </g>

      {/* Soft sparkles & small floating paper scrap */}
      <g className={styles.pulseSoft}>
        <Sparkle cx={74} cy={52} size={6.5} fill="var(--cov-spark)" />
      </g>
      <g className={styles.pulseAlt}>
        <Sparkle cx={246} cy={42} size={5} fill="var(--cov-accent)" />
      </g>
      <circle cx="256" cy="118" r="3" fill="var(--cov-spark)" opacity="0.55" />
      <circle cx="64" cy="134" r="2.5" fill="var(--cov-accent)" opacity="0.45" />
    </>
  );
}

/** 下载失败且暂无预览图：柔和珊瑚色云朵 + 照片卡片 + 重试圆标 */
function FailedScene({ prefix }: { prefix: string }): ReactElement {
  return (
    <>
      <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
        <g transform="rotate(-3 160 94)">
          <rect
            x="100"
            y="34"
            width="120"
            height="108"
            rx="16"
            fill={`url(#${prefix}-card)`}
            stroke="var(--cov-card-stroke)"
            strokeWidth="2"
          />
          <rect
            x="111"
            y="45"
            width="98"
            height="72"
            rx="10"
            fill={`url(#${prefix}-scene)`}
          />
          <g clipPath={`url(#${prefix}-inner-clip)`}>
            <circle cx="136" cy="68" r="9" fill="var(--cov-sun)" opacity="0.7" />
            <path
              d="M108 118l26-26 18 16 20-21 40 31H108Z"
              fill="var(--cov-hill-a)"
              opacity="0.58"
            />
            <path
              d="M150 66l20 20m0-20-20 20"
              stroke="var(--cov-card)"
              strokeWidth="4.2"
              strokeLinecap="round"
              opacity="0.92"
            />
          </g>
          <rect x="122" y="126" width="54" height="5" rx="2.5" fill="var(--cov-ink-soft)" />
          <rect x="182" y="126" width="14" height="5" rx="2.5" fill="var(--cov-accent)" opacity="0.5" />
        </g>
      </g>

      <g transform="translate(208 102)">
        <g className={styles.floatAlt} filter={`url(#${prefix}-shadow)`}>
          <circle
            cx="18"
            cy="18"
            r="18"
            fill={`url(#${prefix}-badge)`}
            stroke="var(--cov-card-stroke)"
            strokeWidth="2"
          />
          <path
            d="M18 11.2v8.2"
            stroke="#ffffff"
            strokeWidth="2.9"
            strokeLinecap="round"
          />
          <circle cx="18" cy="24.6" r="1.8" fill="#ffffff" />
        </g>
      </g>

      <g className={styles.pulseSoft}>
        <Sparkle cx={72} cy={56} size={6} fill="var(--cov-spark)" />
      </g>
      <g className={styles.pulseAlt}>
        <Sparkle cx={248} cy={46} size={4.8} fill="var(--cov-accent)" />
      </g>
    </>
  );
}

/** 排队/下载/暂停且暂无预览图：天蓝卡片 + 山海剪影 + 漂浮下载箭头 */
function PendingScene({ prefix }: { prefix: string }): ReactElement {
  return (
    <>
      <g className={styles.floatSlow} filter={`url(#${prefix}-shadow)`}>
        <g transform="rotate(-2 160 94)">
          <rect
            x="100"
            y="34"
            width="120"
            height="108"
            rx="16"
            fill={`url(#${prefix}-card)`}
            stroke="var(--cov-card-stroke)"
            strokeWidth="2"
          />
          <rect
            x="111"
            y="45"
            width="98"
            height="72"
            rx="10"
            fill={`url(#${prefix}-scene)`}
          />
          <g clipPath={`url(#${prefix}-inner-clip)`}>
            <circle cx="136" cy="68" r="9.5" fill="var(--cov-sun)" opacity="0.88" />
            <path
              d="M108 118l28-30 18 18 18-22 40 34H108Z"
              fill="var(--cov-hill-a)"
              opacity="0.72"
            />
            <path
              d="M142 118l28-28 42 28h-70Z"
              fill="var(--cov-hill-b)"
              opacity="0.62"
            />
          </g>
          <rect x="122" y="126" width="52" height="5" rx="2.5" fill="var(--cov-ink-soft)" />
          <rect x="180" y="126" width="16" height="5" rx="2.5" fill="var(--cov-accent)" opacity="0.52" />
        </g>
      </g>

      <g transform="translate(208 102)">
        <g className={styles.bobSoft} filter={`url(#${prefix}-shadow)`}>
          <circle
            cx="18"
            cy="18"
            r="18"
            fill={`url(#${prefix}-badge)`}
            stroke="var(--cov-card-stroke)"
            strokeWidth="2"
          />
          <path
            d="M18 11v11m0 0-4.4-4.4M18 22l4.4-4.4M12.5 25h11"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>

      <g className={styles.pulseSoft}>
        <Sparkle cx={74} cy={52} size={6.5} fill="var(--cov-spark)" />
      </g>
      <g className={styles.pulseAlt}>
        <Sparkle cx={246} cy={40} size={5} fill="var(--cov-accent)" />
      </g>
    </>
  );
}
