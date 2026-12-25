/**
 * 每日壁纸页纯展示辅助函数：拆分 Bing 版权文案、格式化编辑感日期与画面比例。
 */

export interface DailyCopyrightParts {
  title: string;
  credit: string | null;
}

export interface DailyDateParts {
  fullDate: string;
  dayNumber: string;
  monthLabel: string;
  yearLabel: string;
  shortDate: string;
  weekday: string;
  weekdayFull: string;
  relativeLabel: string | null;
}

const WEEKDAY_SHORT = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const;
const WEEKDAY_FULL = [
  '星期日',
  '星期一',
  '星期二',
  '星期三',
  '星期四',
  '星期五',
  '星期六'
] as const;
const MS_PER_DAY = 86_400_000;

/** 卡片日期文案；createdAt 已按本地零点归一化，直接按本地时区格式化 */
export function formatDailyDate(createdAt: number): string {
  return new Date(createdAt).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * 将 Bing `copyright` 拆分为标题描述与摄影/图库署名。
 * 例：`晨雾中的山峰，瑞士 (© Example / Getty)` → `{ title: '晨雾中的山峰，瑞士', credit: '© Example / Getty' }`
 */
export function parseDailyCopyright(source?: string): DailyCopyrightParts {
  const trimmed = source?.trim() ?? '';
  if (trimmed === '') {
    return { title: '每日精选壁纸', credit: null };
  }
  const match = /^(.*?)\s*[（(]\s*(©[^）)]*)\s*[）)]\s*$/.exec(trimmed);
  if (match === null) {
    return { title: trimmed, credit: null };
  }
  const title = match[1]?.trim() ?? '';
  const credit = match[2]?.trim() ?? '';
  if (title === '') {
    return { title: trimmed, credit: null };
  }
  return { title, credit: credit === '' ? null : credit };
}

/** 生成主舞台与底部胶片条共用的日期拆分与相对标签 */
export function formatDailyDateParts(
  createdAt: number,
  index: number,
  nowMs: number = Date.now()
): DailyDateParts {
  const date = new Date(createdAt);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekdayIdx = date.getDay();

  const today = new Date(nowMs);
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const itemMidnight = new Date(year, month - 1, day).getTime();
  const diffDays = Math.round((todayMidnight - itemMidnight) / MS_PER_DAY);

  let relativeLabel: string | null = null;
  if (diffDays === 0) {
    relativeLabel = '今日壁纸';
  } else if (diffDays === 1) {
    relativeLabel = '昨日壁纸';
  } else if (diffDays >= 2 && diffDays <= 14) {
    relativeLabel = `${diffDays} 天前`;
  } else if (index === 0) {
    relativeLabel = '最新壁纸';
  }

  return {
    fullDate: formatDailyDate(createdAt),
    dayNumber: String(day).padStart(2, '0'),
    monthLabel: `${month}月`,
    yearLabel: String(year),
    shortDate: `${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}`,
    weekday: WEEKDAY_SHORT[weekdayIdx] ?? '',
    weekdayFull: WEEKDAY_FULL[weekdayIdx] ?? '',
    relativeLabel
  };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const temp = x % y;
    x = y;
    y = temp;
  }
  return x || 1;
}

/** 计算简洁的宽高比文案，例如 1920 × 1080 → `16:9` */
export function formatAspectRatio(width: number, height: number): string | null {
  if (width <= 0 || height <= 0) return null;
  const divisor = gcd(width, height);
  return `${Math.round(width / divisor)}:${Math.round(height / divisor)}`;
}
