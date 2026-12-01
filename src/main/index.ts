import { join } from 'node:path';

import { bootstrap, closeStorage, initStorage } from '@main/bootstrap';
import { refreshFollowsOnStartup, registerIpcHandlers } from '@main/ipc/registry';
import { getConfigPath, readConfig } from '@main/network/hostmap';
import { prewarmKonachan } from '@main/network/http-site';
import { applyProxyConfig } from '@main/network/proxy';
import { resolveWindowBounds, WINDOW_BACKGROUND_COLOR } from '@shared/constants';
import { IPC_CHANNELS, type WindowState } from '@shared/ipc-contract';
import { app, BrowserWindow, dialog, Menu, nativeTheme, screen, shell } from 'electron';
import koffi from 'koffi';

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

type DwmSetWindowAttribute = (
  hwnd: number,
  attribute: number,
  value: Uint32Array,
  size: number
) => number;

/** undefined：尚未尝试加载；null：加载失败（保持系统边框） */
let dwmSetWindowAttribute: DwmSetWindowAttribute | null | undefined;

function getDwmSetWindowAttribute(): DwmSetWindowAttribute | null {
  if (dwmSetWindowAttribute !== undefined) return dwmSetWindowAttribute;
  try {
    const dwmapi = koffi.load('dwmapi.dll');
    dwmSetWindowAttribute = dwmapi.func(
      'int __stdcall DwmSetWindowAttribute(intptr_t hwnd, int attr, void *value, int size)'
    ) as DwmSetWindowAttribute;
  } catch {
    dwmSetWindowAttribute = null;
  }
  return dwmSetWindowAttribute;
}

function removeNativeWindowBorder(window: BrowserWindow): void {
  if (process.platform !== 'win32') return;
  const setAttribute = getDwmSetWindowAttribute();
  if (!setAttribute) return;
  try {
    const handle = window.getNativeWindowHandle();
    // HWND 是 32 位句柄扩展出的 64 位值，高位为 0，转 Number 安全
    const hwnd = handle.length >= 8 ? Number(handle.readBigUInt64LE(0)) : handle.readUInt32LE(0);
    setAttribute(hwnd, DWMWA_BORDER_COLOR, new Uint32Array([DWMWA_COLOR_NONE]), 4);
  } catch {
    // 无法调用时保持系统默认边框
  }
}

function createMainWindow(): void {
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
  removeNativeWindowBorder(window);

  // 10 §4.3：状态变化推给渲染层；页面加载完成时补推一次，避免渲染层晚订阅拿不到初始值
  const pushWindowState = (): void => {
    if (window.isDestroyed() || window.webContents.isDestroyed()) return;
    const state: WindowState = {
      maximized: window.isMaximized(),
      focused: window.isFocused(),
      fullscreen: window.isFullScreen(),
      systemDark: systemUsesDark
    };
    window.webContents.send(IPC_CHANNELS.windowState, state);
  };
  // 10 §4.3：这些事件都会改变自绘按钮的形态或可用性
  window.on('maximize', pushWindowState);
  window.on('unmaximize', pushWindowState);
  window.on('focus', pushWindowState);
  window.on('blur', pushWindowState);
  window.on('enter-full-screen', pushWindowState);
  window.on('leave-full-screen', pushWindowState);
  window.webContents.on('did-finish-load', pushWindowState);

  window.once('ready-to-show', () => {
    window.show();
  });

  window.on('closed', () => {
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
