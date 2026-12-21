import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';

import styles from './TitleBar.module.css';

/**
 * 02 §14.1 / DR-017：42px 标题栏 = 拖拽区 + 自绘窗口按钮。
 * 侧栏开关在侧栏左下角，窗口按钮与面板合并为一行，不再保留系统标题栏与系统菜单。
 */
export function TitleBar(): ReactElement {
  const [maximized, setMaximized] = useState(false);

  // 10 §4.3：主进程在最大化 / 还原时广播状态，驱动最大化按钮在还原图标间切换
  useEffect(
    () => window.booru.onWindowState((state) => setMaximized(state.maximized || state.fullscreen)),
    []
  );

  const handleMinimize = (): void => {
    void window.booru.minimizeWindow().catch(() => {
      // 窗口操作失败不影响界面
    });
  };

  const handleToggleMaximize = (): void => {
    void window.booru
      .toggleMaximizeWindow()
      .then((result) => {
        if (result.ok) setMaximized(result.data);
      })
      .catch(() => {
        // 状态事件会兜底更新，这里忽略失败
      });
  };

  const handleClose = (): void => {
    void window.booru.closeWindow().catch(() => {
      // 关闭失败时由主进程日志兜底
    });
  };

  return (
    <header className={styles.root}>
      <div className={styles.drag} aria-hidden="true" />
      <div className={styles.windowControls} data-window-controls="true">
        <button
          type="button"
          className={styles.windowButton}
          aria-label="最小化"
          title="最小化"
          onClick={handleMinimize}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
          </svg>
        </button>
        <button
          type="button"
          className={styles.windowButton}
          aria-label={maximized ? '还原' : '最大化'}
          title={maximized ? '还原' : '最大化'}
          onClick={handleToggleMaximize}
        >
          {maximized ? (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <rect x="8" y="8" width="12" height="12" rx="1" />
              <path d="M4 16V4h12" />
            </svg>
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <rect x="4.5" y="4.5" width="15" height="15" rx="1" />
            </svg>
          )}
        </button>
        <button
          type="button"
          className={`${styles.windowButton} ${styles.closeButton}`}
          aria-label="关闭"
          title="关闭"
          onClick={handleClose}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </header>
  );
}
