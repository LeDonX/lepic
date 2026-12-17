#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod setup;

use std::path::PathBuf;
use std::process::Command;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;

use serde::Serialize;
use tauri::{Emitter, Manager};

use setup::{
    default_install_dir, install_app, installed_info, is_app_running, payload_uncompressed_size,
    run_silent_install, set_round_corners, InitialState, InstallOptions, APP_VERSION,
};

struct AppState {
    installing: AtomicBool,
    last_dir: Mutex<Option<PathBuf>>,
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

#[tauri::command]
fn get_initial_state(state: tauri::State<AppState>) -> InitialState {
    let existing = installed_info();
    let default_dir = existing
        .as_ref()
        .map(|info| info.location.clone())
        .filter(|location| !location.is_empty())
        .unwrap_or_else(|| default_install_dir().to_string_lossy().to_string());
    let _ = state;
    InitialState {
        version: APP_VERSION.to_string(),
        default_dir,
        existing,
        payload_bytes: setup::APP_ZIP.len() as u64,
        installed_bytes: payload_uncompressed_size(),
        app_running: is_app_running(),
    }
}

#[tauri::command]
fn choose_directory(current: String) -> Option<String> {
    let mut dialog = rfd::FileDialog::new().set_title("选择 LePic 安装目录");
    if !current.trim().is_empty() {
        dialog = dialog.set_directory(current.trim());
    }
    dialog
        .pick_folder()
        .map(|path| path.to_string_lossy().to_string())
}

#[tauri::command]
fn start_install(
    app: tauri::AppHandle,
    state: tauri::State<AppState>,
    dir: String,
    desktop_shortcut: bool,
    start_menu_shortcut: bool,
) -> Result<(), String> {
    if state.installing.swap(true, Ordering::SeqCst) {
        return Err("正在安装中，请稍候".into());
    }
    let trimmed = dir.trim().trim_matches('"');
    if trimmed.is_empty() {
        state.installing.store(false, Ordering::SeqCst);
        return Err("请先选择安装目录".into());
    }
    let target = PathBuf::from(trimmed);
    if let Ok(mut guard) = state.last_dir.lock() {
        *guard = Some(target.clone());
    }
    let app_handle = app.clone();
    std::thread::spawn(move || {
        let options = InstallOptions {
            dir: target.clone(),
            desktop_shortcut,
            start_menu_shortcut,
        };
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
        let result = install_app(&options, &mut progress);
        let state = app_handle.state::<AppState>();
        state.installing.store(false, Ordering::SeqCst);
        match result {
            Ok(()) => {
                let _ = app_handle.emit(
                    "install-finished",
                    FinishedPayload {
                        ok: true,
                        error: String::new(),
                        dir: target.to_string_lossy().to_string(),
                    },
                );
            }
            Err(error) => {
                let _ = app_handle.emit(
                    "install-finished",
                    FinishedPayload {
                        ok: false,
                        error,
                        dir: target.to_string_lossy().to_string(),
                    },
                );
            }
        }
    });
    Ok(())
}

#[tauri::command]
fn finish(app: tauri::AppHandle, state: tauri::State<AppState>, launch: bool) {
    if launch {
        if let Ok(guard) = state.last_dir.lock() {
            if let Some(dir) = guard.as_ref() {
                let exe = dir.join("LePic.exe");
                let _ = Command::new(exe).spawn();
            }
        }
    }
    app.exit(0);
}

#[tauri::command]
fn close_app(app: tauri::AppHandle, state: tauri::State<AppState>) -> Result<(), String> {
    if state.installing.load(Ordering::SeqCst) {
        return Err("正在安装，请稍候".into());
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
    let args: Vec<String> = std::env::args().skip(1).collect();
    let silent = args
        .iter()
        .any(|a| a == "/S" || a == "/s" || a.eq_ignore_ascii_case("/silent"));
    let updated = args.iter().any(|a| a == "--updated");
    let force_run = args.iter().any(|a| a == "--force-run");
    let dir_override = args.iter().find_map(|a| {
        a.strip_prefix("/D=")
            .or_else(|| a.strip_prefix("--dir="))
            .map(|s| PathBuf::from(s.trim_matches('"')))
    });

    if updated || silent {
        let launch = if updated {
            force_run || !silent
        } else {
            force_run
        };
        std::process::exit(run_silent_install(updated, launch, dir_override));
    }

    tauri::Builder::default()
        .manage(AppState {
            installing: AtomicBool::new(false),
            last_dir: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            get_initial_state,
            choose_directory,
            start_install,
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
        .run(tauri::generate_context!())
        .expect("LePic 安装器启动失败");
}
