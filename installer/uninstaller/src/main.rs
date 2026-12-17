#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::env;
use std::fs;
use std::os::windows::process::CommandExt;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::thread::sleep;
use std::time::Duration;

use serde::Serialize;
use tauri::{Emitter, Manager};
use winreg::enums::*;
use winreg::RegKey;

const APP_NAME: &str = "LePic";
const APP_VERSION: &str = env!("CARGO_PKG_VERSION");
const UNINSTALLER_NAME: &str = "Uninstall LePic.exe";
const LOADER_DLL_NAME: &str = "WebView2Loader.dll";
const UNINSTALL_ROOT: &str = r"Software\Microsoft\Windows\CurrentVersion\Uninstall";
const OUR_UNINSTALL_KEY: &str = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\LePic";
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

struct AppState {
    busy: AtomicBool,
    needs_cleanup: AtomicBool,
    dir: Mutex<PathBuf>,
}

#[derive(Clone, Serialize)]
struct InitialState {
    mode: &'static str,
    version: String,
    default_dir: String,
    existing: Option<()>,
    payload_bytes: u64,
    installed_bytes: u64,
    app_running: bool,
}

#[derive(Clone, Serialize)]
struct ProgressPayload {
    percent: u8,
    stage: String,
    detail: String,
}

#[derive(Clone, Serialize)]
struct FinishedPayload {
    ok: bool,
    error: String,
    dir: String,
}

#[link(name = "dwmapi", kind = "raw-dylib")]
extern "system" {
    fn DwmSetWindowAttribute(
        hwnd: isize,
        attr: u32,
        pv: *const core::ffi::c_void,
        cb: u32,
    ) -> i32;
}

fn set_round_corners(hwnd: isize) {
    let pref: u32 = 2;
    unsafe {
        DwmSetWindowAttribute(hwnd, 33, &pref as *const u32 as *const core::ffi::c_void, 4);
    }
}

fn current_install_dir() -> PathBuf {
    env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(Path::to_path_buf))
        .unwrap_or_else(|| PathBuf::from(r"C:\Program Files\LePic"))
}

fn display_version() -> String {
    let read_from = |key: &str| -> Option<String> {
        let k = RegKey::predef(HKEY_CURRENT_USER).open_subkey(key).ok()?;
        k.get_value::<String, _>("DisplayVersion").ok()
    };
    if let Some(v) = read_from(OUR_UNINSTALL_KEY) {
        if !v.is_empty() {
            return v;
        }
    }
    if let Ok(root) = RegKey::predef(HKEY_CURRENT_USER).open_subkey(UNINSTALL_ROOT) {
        for name in root.enum_keys().flatten() {
            let Ok(key) = root.open_subkey(&name) else {
                continue;
            };
            let Ok(display) = key.get_value::<String, _>("DisplayName") else {
                continue;
            };
            if display == APP_NAME {
                if let Ok(v) = key.get_value::<String, _>("DisplayVersion") {
                    if !v.is_empty() {
                        return v;
                    }
                }
            }
        }
    }
    APP_VERSION.to_string()
}

fn is_app_running() -> bool {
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
    // 结束 Electron 可能残留的 helper 进程
    let _ = Command::new("taskkill")
        .args(["/IM", "LePic.exe", "/T", "/F"])
        .creation_flags(CREATE_NO_WINDOW)
        .output();
}

fn remove_shortcuts() {
    if let Ok(profile) = env::var("USERPROFILE") {
        let _ = fs::remove_file(Path::new(&profile).join("Desktop").join("LePic.lnk"));
    }
    if let Ok(appdata) = env::var("APPDATA") {
        let _ = fs::remove_file(
            Path::new(&appdata)
                .join(r"Microsoft\Windows\Start Menu\Programs")
                .join("LePic.lnk"),
        );
    }
}

fn remove_uninstall_entries() {
    let Ok(root) = RegKey::predef(HKEY_CURRENT_USER)
        .open_subkey_with_flags(UNINSTALL_ROOT, KEY_READ | KEY_WRITE)
    else {
        return;
    };
    let mut targets = Vec::new();
    for name in root.enum_keys().flatten() {
        if name == APP_NAME {
            targets.push(name);
            continue;
        }
        if let Ok(key) = root.open_subkey(&name) {
            if let Ok(display) = key.get_value::<String, _>("DisplayName") {
                if display == APP_NAME {
                    targets.push(name);
                }
            }
        }
    }
    for name in targets {
        let _ = root.delete_subkey_all(&name);
    }
}

fn uninstall_steps(dir: &Path, progress: &mut dyn FnMut(u8, &str, &str)) -> Result<(), String> {
    progress(4, "准备卸载", "正在关闭正在运行的 LePic");
    kill_app();
    sleep(Duration::from_millis(350));

    progress(12, "正在移除程序文件", "");
    let mut entries: Vec<PathBuf> = fs::read_dir(dir)
        .map_err(|e| format!("读取安装目录失败：{e}"))?
        .flatten()
        .map(|entry| entry.path())
        .collect();
    entries.sort();
    let total = entries.len().max(1);
    for (index, path) in entries.iter().enumerate() {
        let name = path
            .file_name()
            .map(|n| n.to_string_lossy().to_string())
            .unwrap_or_default();
        // 正在运行的卸载器与 WebView2Loader.dll 由退出后的延迟批处理清理
        if name.eq_ignore_ascii_case(UNINSTALLER_NAME)
            || name.eq_ignore_ascii_case(LOADER_DLL_NAME)
        {
            continue;
        }
        if path.is_dir() {
            let _ = fs::remove_dir_all(path);
        } else {
            let _ = fs::remove_file(path);
        }
        let pct = 12 + (((index + 1) as f64 / total as f64) * 64.0) as u8;
        progress(pct.min(76), "正在移除程序文件", &name);
    }

    progress(80, "正在清理快捷方式", "桌面与开始菜单");
    remove_shortcuts();

    progress(86, "正在清理更新缓存", "");
    if let Ok(local) = env::var("LOCALAPPDATA") {
        let local_path = Path::new(&local);
        let lower_dir = dir.to_string_lossy().to_lowercase();
        for cache_name in ["lepic-updater", "lepic-installer"] {
            let cache = local_path.join(cache_name);
            if lower_dir.starts_with(&cache.to_string_lossy().to_lowercase()) {
                continue;
            }
            let _ = fs::remove_dir_all(&cache);
        }
    }

    progress(94, "正在清理卸载信息", "");
    remove_uninstall_entries();

    progress(100, "卸载完成", "");
    Ok(())
}

fn spawn_cleanup_batch(dir: &Path) {
    let dir_str = dir.to_string_lossy().to_string();
    let temp = env::temp_dir();
    let bat = temp.join(format!("lepic-uninstall-{}.cmd", std::process::id()));
    let script = format!(
        "@echo off\r\nping -n 2 127.0.0.1 > nul\r\nrmdir /s /q \"{}\"\r\ndel /f /q \"%~f0\"\r\n",
        dir_str
    );
    if fs::write(&bat, script).is_ok() {
        let _ = Command::new("cmd")
            .args(["/C", &bat.to_string_lossy().to_string()])
            .current_dir(&temp)
            .creation_flags(CREATE_NO_WINDOW)
            .spawn();
    }
}

fn schedule_cleanup(state: &AppState) {
    if state.needs_cleanup.swap(false, Ordering::SeqCst) {
        if let Ok(dir) = state.dir.lock() {
            spawn_cleanup_batch(&dir);
        }
    }
}

fn write_error_log(message: &str) {
    let base = env::var("LOCALAPPDATA")
        .map(|p| PathBuf::from(p).join("lepic-installer"))
        .unwrap_or_else(|_| env::temp_dir().join("lepic-installer"));
    let _ = fs::create_dir_all(&base);
    let line = format!(
        "[{}] {}\r\n",
        chrono_now(),
        message
    );
    let log = base.join("uninstall.log");
    let _ = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(log)
        .map(|mut f| {
            use std::io::Write;
            let _ = f.write_all(line.as_bytes());
        });
}

fn chrono_now() -> String {
    // 避免引入 chrono 依赖，仅用于错误日志时间戳
    let secs = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    format!("unix:{secs}")
}

fn run_quiet(dir: &Path) -> i32 {
    let mut noop = |_percent: u8, _stage: &str, _detail: &str| {};
    match uninstall_steps(dir, &mut noop) {
        Ok(()) => {
            spawn_cleanup_batch(dir);
            0
        }
        Err(err) => {
            write_error_log(&err);
            1
        }
    }
}

#[tauri::command]
fn get_initial_state(state: tauri::State<AppState>) -> InitialState {
    let dir = state
        .dir
        .lock()
        .map(|d| d.clone())
        .unwrap_or_else(|_| current_install_dir());
    InitialState {
        mode: "uninstall",
        version: display_version(),
        default_dir: dir.to_string_lossy().to_string(),
        existing: None,
        payload_bytes: 0,
        installed_bytes: 0,
        app_running: is_app_running(),
    }
}

#[tauri::command]
fn start_uninstall(app: tauri::AppHandle, state: tauri::State<AppState>) -> Result<(), String> {
    if state.busy.swap(true, Ordering::SeqCst) {
        return Err("正在卸载中，请稍候".into());
    }
    let dir = state
        .dir
        .lock()
        .map(|d| d.clone())
        .unwrap_or_else(|_| current_install_dir());
    let app_handle = app.clone();
    std::thread::spawn(move || {
        let mut progress = |percent: u8, stage: &str, detail: &str| {
            let _ = app_handle.emit(
                "install-progress",
                ProgressPayload {
                    percent,
                    stage: stage.to_string(),
                    detail: detail.to_string(),
                },
            );
        };
        let result = uninstall_steps(&dir, &mut progress);
        let state = app_handle.state::<AppState>();
        state.busy.store(false, Ordering::SeqCst);
        match result {
            Ok(()) => {
                state.needs_cleanup.store(true, Ordering::SeqCst);
                let _ = app_handle.emit(
                    "install-finished",
                    FinishedPayload {
                        ok: true,
                        error: String::new(),
                        dir: dir.to_string_lossy().to_string(),
                    },
                );
            }
            Err(error) => {
                let _ = app_handle.emit(
                    "install-finished",
                    FinishedPayload {
                        ok: false,
                        error,
                        dir: dir.to_string_lossy().to_string(),
                    },
                );
            }
        }
    });
    Ok(())
}

#[tauri::command]
fn finish(app: tauri::AppHandle) {
    app.exit(0);
}

#[tauri::command]
fn close_app(app: tauri::AppHandle, state: tauri::State<AppState>) -> Result<(), String> {
    if state.busy.load(Ordering::SeqCst) {
        return Err("正在卸载，请稍候".into());
    }
    app.exit(0);
    Ok(())
}

#[tauri::command]
fn frontend_ready(window: tauri::WebviewWindow) {
    let _ = window.show();
    let _ = window.set_focus();
}

fn main() {
    let args: Vec<String> = env::args().skip(1).collect();
    let quiet = args
        .iter()
        .any(|a| a == "--quiet" || a == "/S" || a.eq_ignore_ascii_case("/s"));
    let dir = current_install_dir();
    if quiet {
        std::process::exit(run_quiet(&dir));
    }

    let app = tauri::Builder::default()
        .manage(AppState {
            busy: AtomicBool::new(false),
            needs_cleanup: AtomicBool::new(false),
            dir: Mutex::new(dir),
        })
        .invoke_handler(tauri::generate_handler![
            get_initial_state,
            start_uninstall,
            finish,
            close_app,
            frontend_ready
        ])
        .setup(|app| {
            if let Some(window) = app.get_webview_window("main") {
                if let Ok(hwnd) = window.hwnd() {
                    set_round_corners(hwnd.0 as isize);
                }
            }
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("LePic 卸载器启动失败");

    app.run(|app_handle, event| {
        if let tauri::RunEvent::Exit = event {
            if let Some(state) = app_handle.try_state::<AppState>() {
                schedule_cleanup(&state);
            }
        }
    });
}
