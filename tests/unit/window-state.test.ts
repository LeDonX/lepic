import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { parseWindowState, readWindowState, writeWindowState } from '@main/window-state';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('窗口记忆 DR-145', () => {
  let dir = '';

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'lepic-window-state-'));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('文件缺失时回落为窗口模式', () => {
    expect(readWindowState(join(dir, 'window-state.json'))).toEqual({ maximized: false });
  });

  it('写入后可读回最大化状态', () => {
    const filePath = join(dir, 'window-state.json');
    writeWindowState(filePath, { maximized: true });
    expect(readWindowState(filePath)).toEqual({ maximized: true });
  });

  it('JSON 损坏时回落为窗口模式', () => {
    const filePath = join(dir, 'window-state.json');
    writeFileSync(filePath, '{ not json', 'utf8');
    expect(readWindowState(filePath)).toEqual({ maximized: false });
  });

  it('只认布尔 true，其他值按窗口模式处理', () => {
    expect(parseWindowState({ maximized: 'true' })).toEqual({ maximized: false });
    expect(parseWindowState(null)).toEqual({ maximized: false });
  });
});
