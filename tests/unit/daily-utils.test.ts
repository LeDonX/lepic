import { describe, expect, it } from 'vitest';

import {
  formatAspectRatio,
  formatDailyDateParts,
  parseDailyCopyright
} from '../../src/renderer/pages/daily-utils';

describe('daily-utils', () => {
  it('拆分半角与全角版权署名', () => {
    expect(parseDailyCopyright('晨雾中的山峰，瑞士 (© Example / Getty)')).toEqual({
      title: '晨雾中的山峰，瑞士',
      credit: '© Example / Getty'
    });
    expect(parseDailyCopyright('日出海岸线（© Photographer）')).toEqual({
      title: '日出海岸线',
      credit: '© Photographer'
    });
  });

  it('无版权括号或为空时安全回退', () => {
    expect(parseDailyCopyright('纯粹的风景描述')).toEqual({
      title: '纯粹的风景描述',
      credit: null
    });
    expect(parseDailyCopyright('   ')).toEqual({
      title: '每日精选壁纸',
      credit: null
    });
    expect(parseDailyCopyright(undefined)).toEqual({
      title: '每日精选壁纸',
      credit: null
    });
  });

  it('按日历日计算相对标签并回退最新壁纸', () => {
    const now = new Date(2026, 11, 26, 12, 0).getTime();
    const today = new Date(2026, 11, 26).getTime();
    const yesterday = new Date(2026, 11, 25).getTime();
    const threeDaysAgo = new Date(2026, 11, 23).getTime();
    const oldDate = new Date(2026, 10, 6).getTime();

    expect(formatDailyDateParts(today, 0, now)).toMatchObject({
      dayNumber: '26',
      monthLabel: '12月',
      yearLabel: '2026',
      shortDate: '12/26',
      weekday: '周六',
      weekdayFull: '星期六',
      relativeLabel: '今日壁纸'
    });
    expect(formatDailyDateParts(yesterday, 1, now).relativeLabel).toBe('昨日壁纸');
    expect(formatDailyDateParts(threeDaysAgo, 3, now).relativeLabel).toBe('3 天前');
    expect(formatDailyDateParts(oldDate, 0, now).relativeLabel).toBe('最新壁纸');
    expect(formatDailyDateParts(oldDate, 1, now).relativeLabel).toBeNull();
  });

  it('计算画面宽高比并在无效尺寸时返回 null', () => {
    expect(formatAspectRatio(1920, 1080)).toBe('16:9');
    expect(formatAspectRatio(2560, 1600)).toBe('8:5');
    expect(formatAspectRatio(0, 1080)).toBeNull();
  });
});
