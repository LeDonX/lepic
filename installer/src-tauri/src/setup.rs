use std::fs;
use std::io::Cursor;
use std::os::windows::process::CommandExt;
use std::path::{Component, Path, PathBuf};
use std::process::Command;
use std::thread::sleep;
use std::time::Duration;

use serde::Serialize;
use windows::core::{Interface, HSTRING};
use windows::Win32::System::Com::{
    CoCreateInstance, CoInitializeEx, IPersistFile, CLSCTX_INPROC_SERVER, COINIT_APARTMENTTHREADED,
};
use windows::Win32::UI::Shell::{IShellLinkW, ShellLink};
use winreg::enums::*;
use winreg::RegKey;

pub static APP_ZIP: &[u8] = include_bytes!("../payload/app.zip");
pub static UNINSTALLER_EXE: &[u8] = include_bytes!("../payload/uninstaller.exe");
pub static WEBVIEW2_LOADER_DLL: &[u8] = include_bytes!("../payload/WebView2Loader.dll");

pub const APP_NAME: &str = "LePic";
pub const APP_VERSION: &str = env!("CARGO_PKG_VERSION");
pub const UNINSTALLER_NAME: &str = "Uninstall LePic.exe";

const UNINSTALL_ROOT: &str = r"Software\Microsoft\Windows\CurrentVersion\Uninstall";
const OUR_UNINSTALL_KEY: &str = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\LePic";
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

#[derive(Clone, Serialize)]
pub struct InstalledInfo {
    pub location: String,
    pub version: String,
}

#[derive(Clone, Serialize)]
pub struct InitialState {
    pub version: String,
    pub default_dir: String,
    pub existing: Option<InstalledInfo>,
    pub payload_bytes: u64,
    pub installed_bytes: u64,
    pub app_running: bool,
}

pub struct InstallOptions {
    pub dir: PathBuf,
    pub desktop_shortcut: bool,
    pub start_menu_shortcut: bool,
}

#[link(name = "dwmapi", kind = "raw-dylib")]
extern "system" {
    fn DwmSetWindowAttribute(hwnd: isize, attr: u32, pv: *const core::ffi::c_void, cb: u32) -> i32;
}

/// Windows 11 无边框窗口圆角（DWMWA_WINDOW_CORNER_PREFERENCE = 33, DWMWCP_ROUND = 2）
pub fn set_round_corners(hwnd: isize) {
    let pref: u32 = 2;
    unsafe {
        DwmSetWindowAttribute(hwnd, 33, &pref as *const u32 as *const core::ffi::c_void, 4);
    }
}

pub fn default_install_dir() -> PathBuf {
    match std::env::var("LOCALAPPDATA") {
        Ok(local) => PathBuf::from(local).join("Programs").join(APP_NAME),
        Err(_) => PathBuf::from(r"C:\Program Files\LePic"),
    }
}

fn desktop_shortcut_path() -> Option<PathBuf> {
    std::env::var("USERPROFILE").ok().map(|p| {
        PathBuf::from(p)
            .join("Desktop")
            .join(format!("{APP_NAME}.lnk"))
    })
}

fn start_menu_shortcut_path() -> Option<PathBuf> {
    std::env::var("APPDATA").ok().map(|p| {
        PathBuf::from(p)
            .join(r"Microsoft\Windows\Start Menu\Programs")
            .join(format!("{APP_NAME}.lnk"))
    })
}

/// 读取已安装信息：优先本安装器写入的卸载键，其次兼容旧 NSIS 安装留下的 DisplayName=LePic 键
pub fn installed_info() -> Option<InstalledInfo> {
    if let Ok(key) = RegKey::predef(HKEY_CURRENT_USER).open_subkey(OUR_UNINSTALL_KEY) {
        if let Ok(location) = key.get_value::<String, _>("InstallLocation") {
            if !location.is_empty() {
                let version: String = key.get_value("DisplayVersion").unwrap_or_default();
                return Some(InstalledInfo { location, version });
            }
        }
    }
    let root = RegKey::predef(HKEY_CURRENT_USER)
        .open_subkey(UNINSTALL_ROOT)
        .ok()?;
    for name in root.enum_keys().flatten() {
        let Ok(key) = root.open_subkey(&name) else {
            continue;
        };
        let Ok(display) = key.get_value::<String, _>("DisplayName") else {
            continue;
        };
        if display != APP_NAME {
            continue;
        }
        let location: String = key.get_value("InstallLocation").unwrap_or_default();
        if !location.is_empty() {
            let version: String = key.get_value("DisplayVersion").unwrap_or_default();
            return Some(InstalledInfo { location, version });
        }
    }
    None
}

pub fn is_app_running() -> bool {
    Command::new("tasklist")
        .args(["/FI", "IMAGENAME eq LePic.exe", "/NH"])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .map(|out| {
            String::from_utf8_lossy(&out.stdout)
                .to_lowercase()
                .contains("lepic.exe")
        })
        .unwrap_or(false)
}

fn kill_app() {
    let _ = Command::new("taskkill")
        .args(["/IM", "LePic.exe", "/F"])
        .creation_flags(CREATE_NO_WINDOW)
        .output();
}

pub fn payload_uncompressed_size() -> u64 {
    let Ok(mut zip) = zip::ZipArchive::new(Cursor::new(APP_ZIP)) else {
        return 0;
    };
    (0..zip.len())
        .filter_map(|i| zip.by_index(i).ok().map(|f| f.size()))
        .sum()
}

fn write_uninstall_registry(dir: &Path, estimated_kb: u32) -> Result<(), String> {
    // 清理旧 NSIS 或历史版本留下的同名卸载键，避免“应用和功能”里出现重复条目
    if let Ok(root) = RegKey::predef(HKEY_CURRENT_USER)
        .open_subkey_with_flags(UNINSTALL_ROOT, KEY_READ | KEY_WRITE)
    {
        let mut legacy = Vec::new();
        for name in root.enum_keys().flatten() {
            if name == APP_NAME {
                continue;
            }
            if let Ok(key) = root.open_subkey(&name) {
                if let Ok(display) = key.get_value::<String, _>("DisplayName") {
                    if display == APP_NAME {
                        legacy.push(name);
                    }
                }
            }
        }
        for name in legacy {
            let _ = root.delete_subkey_all(&name);
        }
    }

    let key = RegKey::predef(HKEY_CURRENT_USER)
        .create_subkey(OUR_UNINSTALL_KEY)
        .map_err(|e| format!("写入卸载注册表失败：{e}"))?;
    let dir_str = dir.to_string_lossy().to_string();
    let exe = dir.join(format!("{APP_NAME}.exe"));
    let uninstaller = dir.join(UNINSTALLER_NAME);
    let date = chrono::Local::now().format("%Y%m%d").to_string();

    let reg_err = |e: std::io::Error| format!("写入卸载注册表失败：{e}");
    key.set_value("DisplayName", &APP_NAME).map_err(reg_err)?;
    key.set_value("DisplayVersion", &APP_VERSION)
        .map_err(reg_err)?;
    key.set_value("Publisher", &"LeDon").map_err(reg_err)?;
    key.set_value("DisplayIcon", &format!("{},0", exe.display()))
        .map_err(reg_err)?;
    key.set_value("InstallLocation", &dir_str)
        .map_err(reg_err)?;
    key.set_value("UninstallString", &format!("\"{}\"", uninstaller.display()))
        .map_err(reg_err)?;
    key.set_value(
        "QuietUninstallString",
        &format!("\"{}\" --quiet", uninstaller.display()),
    )
    .map_err(reg_err)?;
    key.set_value("InstallDate", &date).map_err(reg_err)?;
    key.set_value("EstimatedSize", &estimated_kb)
        .map_err(reg_err)?;
    key.set_value("NoModify", &1u32).map_err(reg_err)?;
    key.set_value("NoRepair", &1u32).map_err(reg_err)?;
    Ok(())
}

fn create_shortcut(
    lnk: &Path,
    target: &Path,
    workdir: &Path,
    description: &str,
) -> Result<(), String> {
    if let Some(parent) = lnk.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("创建快捷方式目录失败：{e}"))?;
    }
    if lnk.exists() {
        let _ = fs::remove_file(lnk);
    }
    unsafe {
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        let link: IShellLinkW = CoCreateInstance(&ShellLink, None, CLSCTX_INPROC_SERVER)
            .map_err(|e| format!("创建快捷方式失败：{e}"))?;
        link.SetPath(&HSTRING::from(target.as_os_str()))
            .map_err(|e| format!("设置快捷方式目标失败：{e}"))?;
        link.SetWorkingDirectory(&HSTRING::from(workdir.as_os_str()))
            .map_err(|e| format!("设置快捷方式工作目录失败：{e}"))?;
        link.SetDescription(&HSTRING::from(description))
            .map_err(|e| format!("设置快捷方式描述失败：{e}"))?;
        link.SetIconLocation(&HSTRING::from(target.as_os_str()), 0)
            .map_err(|e| format!("设置快捷方式图标失败：{e}"))?;
        let persist: IPersistFile = link
            .cast()
            .map_err(|e| format!("快捷方式接口转换失败：{e}"))?;
        persist
            .Save(&HSTRING::from(lnk.as_os_str()), true)
            .map_err(|e| format!("保存快捷方式失败：{e}"))?;
    }
    Ok(())
}

fn safe_join(base: &Path, raw_name: &str) -> Result<PathBuf, String> {
    let normalized = raw_name.replace('\\', "/");
    let rel = normalized.trim_start_matches("./");
    let path = Path::new(rel);
    let bad = path.is_absolute()
        || path.components().any(|c| {
            matches!(
                c,
                Component::ParentDir | Component::Prefix(_) | Component::RootDir
            )
        });
    if bad || rel.is_empty() {
        return Err(format!("安装载荷包含非法路径：{raw_name}"));
    }
    Ok(base.join(path))
}

/// 解压内嵌载荷到目标目录，并写入卸载器、快捷方式与卸载注册表
pub fn install_app(
    options: &InstallOptions,
    progress: &mut dyn FnMut(u8, &str, &str),
) -> Result<(), String> {
    let dir = options.dir.clone();
    if dir.as_os_str().is_empty() {
        return Err("安装目录不能为空".into());
    }
    fs::create_dir_all(&dir).map_err(|e| format!("无法创建安装目录 {}：{e}", dir.display()))?;

    // 写权限探测：自定义到无权限目录时给出明确提示
    let probe = dir.join(".lepic-install-probe");
    fs::write(&probe, b"ok")
        .map_err(|e| format!("没有写入该目录的权限，请选择其他目录或使用默认目录（{e}）"))?;
    let _ = fs::remove_file(&probe);

    progress(2, "准备安装", "正在关闭正在运行的 LePic");
    kill_app();
    sleep(Duration::from_millis(350));

    progress(5, "正在写入程序文件", "");
    let mut zip =
        zip::ZipArchive::new(Cursor::new(APP_ZIP)).map_err(|e| format!("读取安装载荷失败：{e}"))?;
    let total: u64 = (0..zip.len())
        .filter_map(|i| zip.by_index(i).ok().map(|f| f.size()))
        .sum::<u64>()
        .max(1);
    let mut done: u64 = 0;
    let mut last_pct: u8 = 5;
    for i in 0..zip.len() {
        let mut entry = zip
            .by_index(i)
            .map_err(|e| format!("读取安装载荷失败：{e}"))?;
        let name = entry.name().to_string();
        if name.ends_with('/') || name.ends_with('\\') {
            continue;
        }
        let target = safe_join(&dir, &name)?;
        if let Some(parent) = target.parent() {
            fs::create_dir_all(parent).map_err(|e| format!("创建目录失败：{e}"))?;
        }
        if target.exists() {
            let _ = fs::remove_file(&target);
        }
        let mut out = fs::File::create(&target)
            .map_err(|e| format!("写入 {} 失败：{e}", target.display()))?;
        std::io::copy(&mut entry, &mut out)
            .map_err(|e| format!("写入 {} 失败：{e}", target.display()))?;
        done += entry.size();
        let pct = 5 + ((done as f64 / total as f64) * 82.0) as u8;
        if pct > last_pct {
            last_pct = pct;
            let display = target
                .file_name()
                .map(|n| n.to_string_lossy().to_string())
                .unwrap_or_default();
            progress(pct.min(87), "正在写入程序文件", &display);
        }
    }

    progress(90, "正在写入卸载程序", "");
    let uninstaller_path = dir.join(UNINSTALLER_NAME);
    if uninstaller_path.exists() {
        let _ = fs::remove_file(&uninstaller_path);
    }
    fs::write(&uninstaller_path, UNINSTALLER_EXE).map_err(|e| format!("写入卸载程序失败：{e}"))?;
    let loader_path = dir.join("WebView2Loader.dll");
    if loader_path.exists() {
        let _ = fs::remove_file(&loader_path);
    }
    fs::write(&loader_path, WEBVIEW2_LOADER_DLL)
        .map_err(|e| format!("写入 WebView2Loader.dll 失败：{e}"))?;

    let app_exe = dir.join(format!("{APP_NAME}.exe"));
    if options.desktop_shortcut {
        progress(93, "正在创建快捷方式", "桌面快捷方式");
        if let Some(lnk) = desktop_shortcut_path() {
            create_shortcut(&lnk, &app_exe, &dir, APP_NAME)?;
        }
    }
    if options.start_menu_shortcut {
        progress(95, "正在创建快捷方式", "开始菜单快捷方式");
        if let Some(lnk) = start_menu_shortcut_path() {
            create_shortcut(&lnk, &app_exe, &dir, APP_NAME)?;
        }
    }

    progress(98, "正在写入卸载信息", "");
    let estimated_kb =
        ((total + UNINSTALLER_EXE.len() as u64 + WEBVIEW2_LOADER_DLL.len() as u64) / 1024) as u32;
    write_uninstall_registry(&dir, estimated_kb)?;

    progress(100, "安装完成", "");
    Ok(())
}

fn write_error_log(message: &str) {
    let base = std::env::var("LOCALAPPDATA")
        .map(|p| PathBuf::from(p).join("lepic-installer"))
        .unwrap_or_else(|_| std::env::temp_dir().join("lepic-installer"));
    let _ = fs::create_dir_all(&base);
    let line = format!(
        "[{}] {}\r\n",
        chrono::Local::now().format("%Y-%m-%d %H:%M:%S"),
        message
    );
    let log = base.join("install.log");
    let _ = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(log)
        .map(|mut f| {
            use std::io::Write;
            let _ = f.write_all(line.as_bytes());
        });
}

/// 静默安装 / 自动更新入口（electron-updater 会以 `--updated [/S] [--force-run]` 调用）
pub fn run_silent_install(updated: bool, launch_after: bool, dir_override: Option<PathBuf>) -> i32 {
    let dir = dir_override
        .or_else(|| {
            if updated {
                installed_info().map(|info| PathBuf::from(info.location))
            } else {
                None
            }
        })
        .unwrap_or_else(default_install_dir);

    let options = InstallOptions {
        dir: dir.clone(),
        desktop_shortcut: !updated,
        start_menu_shortcut: !updated,
    };
    let mut noop = |_pct: u8, _stage: &str, _detail: &str| {};
    match install_app(&options, &mut noop) {
        Ok(()) => {
            if launch_after {
                let exe = dir.join(format!("{APP_NAME}.exe"));
                if let Err(err) = Command::new(&exe).spawn() {
                    write_error_log(&format!("启动 {} 失败：{err}", exe.display()));
                    return 2;
                }
            }
            0
        }
        Err(err) => {
            write_error_log(&err);
            1
        }
    }
}
