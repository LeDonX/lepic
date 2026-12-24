import { join } from 'node:path';

import { bootstrap, closeStorage, initStorage } from '@main/bootstrap';
import { refreshFollowsOnStartup, registerIpcHandlers } from '@main/ipc/registry';
import { getConfigPath, readConfig } from '@main/network/hostmap';
import { prewarmKonachan } from '@main/network/http-site';
import { applyProxyConfig } from '@main/network/proxy';
import {
  readWindowState,
  WINDOW_STATE_FILE_NAME,
  writeWindowState
} from '@main/window-state';
import { resolveWindowBounds, WINDOW_BACKGROUND_COLOR } from '@shared/constants';
import { IMAGE_PROTOCOL_SCHEME } from '@shared/image-protocol';
import { IPC_CHANNELS, type WindowState } from '@shared/ipc-contract';
import { app, BrowserWindow, dialog, Menu, nativeTheme, protocol, screen, shell } from 'electron';
import koffi from 'koffi';

// 必须在 app ready 之前注册：启用 stream 让 Chromium <img> 边收边解码渐进显示
protocol.registerSchemesAsPrivileged([
  {
    scheme: IMAGE_PROTOCOL_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true
    }
  }
]);

// 单实例锁必须在 ready 之前申请：拿不到锁说明已有实例在运行
const hasSingleInstanceLock = app.requestSingleInstanceLock();

let mainWindow: BrowserWindow | null = null;
/** DR-129：系统深色主题（启动时读取一次），用于渲染层调低玻璃高光 */
let systemUsesDark = false;

/**
 * DR-126：Windows 11 会给每个窗口画 1px 系统边框（跟随系统深色模式呈灰色），
 * Electron 没有对应开关，这里用 DwmSetWindowAttribute(DWMWA_BORDER_COLOR = DWMWA_COLOR_NONE)
 * 关闭；调用失败时保留系统默认边框，不影响窗口功能。
 * DR-130：改用 koffi 在进程内直接调用 dwmapi，不再拉起隐藏 PowerShell 子进程
 * （避免安全软件每次启动告警）。
 */
const DWMWA_BORDER_COLOR = 34;
const DWMWA_COLOR_NONE = 0xfffffffe;

function loadDwmApi() {
  if (process.platform !== 'win32') return null;
  try {
    const library = koffi.load('dwmapi.dll');
    return {
      setAttribute: library.func(
        'int __stdcall DwmSetWindowAttribute(intptr_t hwnd, int attr, void *value, int size)'
      ),
      extendFrame: library.func(
        'int __stdcall DwmExtendFrameIntoClientArea(intptr_t hwnd, void *margins)'
      )
    };
  } catch {
    return null;
  }
}

const dwm = loadDwmApi();
const acrylicMargins = new Int32Array([-1, -1, -1, -1]);
const zeroMargins = new Int32Array([0, 0, 0, 0]);
const WM_WINDOWPOSCHANGED = 0x0047;
const WM_DWMCOMPOSITIONCHANGED = 0x031e;
const ACRYLIC_REFRESH_DELAY_MS = 250;
const ACRYLIC_MAXIMIZE_REFRESH_INTERVAL_MS = 16;

function getWindowHandle(window: BrowserWindow): number | bigint {
  const handle = window.getNativeWindowHandle();
  return handle.length >= 8 ? handle.readBigUInt64LE(0) : handle.readUInt32LE(0);
}

function publishWindowState(window: BrowserWindow): void {
  if (window.isDestroyed() || window.webContents.isDestroyed()) return;
  const state: WindowState = {
    maximized: window.isMaximized(),
    focused: window.isFocused(),
    fullscreen: window.isFullScreen(),
    systemDark: systemUsesDark
  };
  window.webContents.send(IPC_CHANNELS.windowState, state);
}

function createMainWindow(): void {
  // DR-145：恢复上次退出前的最大化状态
  const windowStatePath = join(app.getPath('userData'), WINDOW_STATE_FILE_NAME);
  const savedWindowState = readWindowState(windowStatePath);
  // DR-080：按主屏可用区域收敛，小屏 / 高 DPI 下默认尺寸不超出屏幕
  const bounds = resolveWindowBounds(screen.getPrimaryDisplay().workAreaSize);
  const window = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    minWidth: bounds.minWidth,
    minHeight: bounds.minHeight,
    show: false,
    // DR-017：完全自绘窗口，最小化 / 最大化 / 关闭按钮与面板合并（02 §14.1）
    frame: false,
    // DR-124：用户确认「透桌面」版本过透，恢复系统 Acrylic 做桌面模糊；Acrylic 的灰罩改由
    // 渲染层高饱和彩色玻璃覆盖（渐变压到 30%，光斑提供主体颜色）。
    roundedCorners: true,
    backgroundMaterial: 'acrylic',
    backgroundColor: WINDOW_BACKGROUND_COLOR,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow = window;
  const persistWindowState = (): void => {
    writeWindowState(windowStatePath, { maximized: window.isMaximized() });
  };
  // DR-145：最大化 / 还原即时落盘，关闭前再补一次终态
  window.on('maximize', persistWindowState);
  window.on('unmaximize', persistWindowState);
  window.on('close', persistWindowState);

  dwm?.setAttribute(
    getWindowHandle(window),
    DWMWA_BORDER_COLOR,
    new Uint32Array([DWMWA_COLOR_NONE]),
    4
  );

  // 10 §4.3：状态变化推给渲染层；页面加载完成时补推一次，避免渲染层晚订阅拿不到初始值
  const pushWindowState = (): void => publishWindowState(window);
  let acrylicImmediate: NodeJS.Immediate | undefined;
  let acrylicRefresh: NodeJS.Timeout | undefined;
  let acrylicMaximizeRefresh: NodeJS.Timeout | undefined;
  const extendFrame = (): void => {
    if (!window.isDestroyed()) dwm?.extendFrame(getWindowHandle(window), acrylicMargins);
  };
  const resetAcrylicFrame = (): void => {
    if (!dwm || window.isDestroyed()) return;
    const hwnd = getWindowHandle(window);
    // 先归零再铺满整个客户区，避免 DWM 在 Z-order / 焦点切换后停留在缓存底色
    dwm.extendFrame(hwnd, zeroMargins);
    dwm.extendFrame(hwnd, acrylicMargins);
  };
  const scheduleAcrylicRefresh = (): void => {
    if (!dwm) return;
    if (acrylicImmediate === undefined) {
      acrylicImmediate = setImmediate(() => {
        acrylicImmediate = undefined;
        resetAcrylicFrame();
      });
    }
    clearTimeout(acrylicRefresh);
    acrylicRefresh = setTimeout(() => {
      clearInterval(acrylicMaximizeRefresh);
      extendFrame();
    }, ACRYLIC_REFRESH_DELAY_MS);
  };
  const updateFrame = (): void => {
    scheduleAcrylicRefresh();
    pushWindowState();
  };
  if (process.platform === 'win32' && dwm) {
    // Chromium 处理 WM_WINDOWPOSCHANGED 时会重置客户区边距（即使未触发 focus 也会使 Acrylic
    // 回退成深色底）；钩住该消息与 DWM 合成变更，在消息处理完后立即重置恢复。
    window.hookWindowMessage(WM_WINDOWPOSCHANGED, () => {
      scheduleAcrylicRefresh();
    });
    window.hookWindowMessage(WM_DWMCOMPOSITIONCHANGED, () => {
      scheduleAcrylicRefresh();
    });
  }
  window.on('show', updateFrame);
  window.on('maximize', () => {
    if (dwm) {
      // DR-137：最大化动画中 DWM 会回退到深灰，需要在动画期间补刷边距。
      clearInterval(acrylicMaximizeRefresh);
      acrylicMaximizeRefresh = setInterval(extendFrame, ACRYLIC_MAXIMIZE_REFRESH_INTERVAL_MS);
    }
    updateFrame();
  });
  window.on('unmaximize', updateFrame);
  window.on('restore', updateFrame);
  // DR-136：从遮挡窗口切回时可能只收到 focus，需重新应用 Acrylic 的 DWM 边距。
  window.on('focus', updateFrame);
  window.on('blur', pushWindowState);
  window.on('enter-full-screen', updateFrame);
  window.on('leave-full-screen', updateFrame);
  window.webContents.on('did-finish-load', pushWindowState);

  // 鼠标侧键（X1 后退 / X2 前进）在 Windows 上由 Chromium 转成 app-command，转发给渲染层处理
  window.on('app-command', (_event, command) => {
    if (window.webContents.isDestroyed()) return;
    if (command === 'browser-backward') {
      window.webContents.send(IPC_CHANNELS.historyNavigate, 'back');
    } else if (command === 'browser-forward') {
      window.webContents.send(IPC_CHANNELS.historyNavigate, 'forward');
    }
  });

  window.once('ready-to-show', () => {
    // 先最大化再显示，避免窗口模式闪现一帧
    if (savedWindowState.maximized) window.maximize();
    window.show();
  });

  window.on('closed', () => {
    if (acrylicImmediate !== undefined) clearImmediate(acrylicImmediate);
    clearTimeout(acrylicRefresh);
    clearInterval(acrylicMaximizeRefresh);
    if (mainWindow !== window) return;
    mainWindow = null;
    // DR-060：konachan 的隐藏 CF 窗口一直存在，`window-all-closed` 不会触发，
    // 关闭主窗口即视为退出应用（macOS 保持常驻）
    if (process.platform !== 'darwin') app.quit();
  });

  // 外链一律不在应用内打开，交给系统浏览器
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url);
    return { action: 'deny' };
  });

  const rendererUrl = process.env['ELECTRON_RENDERER_URL'];
  if (rendererUrl) {
    void window.loadURL(rendererUrl);
  } else {
    void window.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

/** 第二次启动时还原并聚焦已有窗口，不再创建新窗口 */
function focusMainWindow(): void {
  if (!mainWindow || mainWindow.isDestroyed()) {
    createMainWindow();
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  if (!mainWindow.isVisible()) mainWindow.show();
  mainWindow.focus();
}

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  // 开关注入必须先于 app ready，否则对 Chromium 网络栈无效
  bootstrap();

  // DR-093：亮色为默认主题；外观以 config.json 为准（暗色 token 保留但界面不可选）
  // DR-129：themeSource 会强制渲染层配色，读取系统深色偏好时临时切到 system，读完立即还原
  const appearanceTheme = readConfig(getConfigPath()).appearance.theme;
  nativeTheme.themeSource = 'system';
  systemUsesDark = nativeTheme.shouldUseDarkColors;
  nativeTheme.themeSource = appearanceTheme;

  app.on('second-instance', () => {
    focusMainWindow();
  });

  void app.whenReady().then(async () => {
    // 数据库迁移失败属于不可恢复错误，明确告知后退出，不静默降级
    try {
      initStorage();
    } catch (error) {
      dialog.showErrorBox(
        '数据库初始化失败',
        error instanceof Error ? error.message : String(error)
      );
      app.quit();
      return;
    }

    // DR-039：代理只能在 app ready 后应用；复检与探测不阻塞窗口创建
    await applyProxyConfig(readConfig(getConfigPath()).network.proxy);

    app.setAppUserModelId('com.lepic.app');
    // 10 §4.1 / DR-017：完全自绘窗口不再保留系统菜单（File / Edit / View / Window / Help）
    Menu.setApplicationMenu(null);
    registerIpcHandlers();
    createMainWindow();
    // DR-068：主窗口先展示，随后后台完成 konachan 的 CF 验证，用户点进 konachan 时通常已就绪
    prewarmKonachan();
    // DR-069：错开 CF 预热与搜索首屏，延迟 3s 后台刷新关注；失败静默
    setTimeout(() => {
      refreshFollowsOnStartup();
    }, 3000);

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });

  app.on('will-quit', () => {
    closeStorage();
  });
}
