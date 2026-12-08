import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/**
 * DR-145：窗口记忆单独存 `userData/window-state.json`，不并入 `config.json`。
 * `config.json` 由设置页整体回写，混入窗口字段会被下一次保存覆盖。
 */
export const WINDOW_STATE_FILE_NAME = 'window-state.json';

export interface WindowStateSnapshot {
  /** 上次退出前是否处于最大化 */
  maximized: boolean;
}

export function defaultWindowState(): WindowStateSnapshot {
  return { maximized: false };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** 缺失或非法字段回落默认值，单项损坏不影响启动 */
export function parseWindowState(raw: unknown): WindowStateSnapshot {
  const record: Record<string, unknown> = isRecord(raw) ? raw : {};
  return { maximized: record['maximized'] === true };
}

/** 读取失败（缺失、损坏）回落默认值，启动流程不因窗口记忆中断。 */
export function readWindowState(filePath: string): WindowStateSnapshot {
  if (!existsSync(filePath)) return defaultWindowState();
  try {
    return parseWindowState(JSON.parse(readFileSync(filePath, 'utf8')) as unknown);
  } catch {
    return defaultWindowState();
  }
}

/** 先写临时文件再改名；写入失败静默忽略，窗口记忆属于体验增强，不阻断退出流程。 */
export function writeWindowState(filePath: string, state: WindowStateSnapshot): void {
  try {
    mkdirSync(dirname(filePath), { recursive: true });
    const tempPath = `${filePath}.tmp`;
    writeFileSync(tempPath, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
    renameSync(tempPath, filePath);
  } catch {
    // 忽略磁盘写入失败
  }
}
