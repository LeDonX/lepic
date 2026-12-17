#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::env;
use std::ffi::OsStr;
use std::fs;
use std::os::windows::ffi::OsStrExt;
use std::path::{Path, PathBuf};
use std::process::{exit, Command};
use std::thread::sleep;
use std::time::Duration;

static INNER_EXE: &[u8] = include_bytes!("../payload/installer-inner.exe");
static WEBVIEW2_LOADER: &[u8] = include_bytes!("../payload/WebView2Loader.dll");

const VERSION: &str = env!("CARGO_PKG_VERSION");

#[link(name = "user32", kind = "raw-dylib")]
extern "system" {
    fn MessageBoxW(
        hwnd: *mut core::ffi::c_void,
        text: *const u16,
        caption: *const u16,
        utype: u32,
    ) -> i32;
}

fn show_error(message: &str) {
    let text: Vec<u16> = OsStr::new(message)
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();
    let caption: Vec<u16> = OsStr::new("LePic 安装程序")
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();
    unsafe {
        MessageBoxW(std::ptr::null_mut(), text.as_ptr(), caption.as_ptr(), 0x10);
    }
}

fn build_fingerprint() -> u64 {
    let mut hash: u64 = 0xcbf2_9ce4_8422_2325;
    for byte in INNER_EXE {
        hash ^= *byte as u64;
        hash = hash.wrapping_mul(0x0000_0100_0000_01b3);
    }
    hash
}

fn runtime_dir() -> Result<PathBuf, String> {
    let local = env::var("LOCALAPPDATA").map_err(|_| "无法读取 LOCALAPPDATA".to_string())?;
    let fingerprint = build_fingerprint();
    Ok(PathBuf::from(local)
        .join("lepic-installer")
        .join("runtime")
        .join(format!("v{VERSION}-{fingerprint:016x}")))
}

fn sync_file(path: &Path, bytes: &[u8]) -> Result<(), String> {
    if let Ok(meta) = fs::metadata(path) {
        if meta.len() == bytes.len() as u64 {
            return Ok(());
        }
    }
    let tmp = path.with_extension("tmp");
    let _ = fs::remove_file(&tmp);
    fs::write(&tmp, bytes).map_err(|e| format!("释放 {} 失败：{e}", path.display()))?;
    let _ = fs::remove_file(path);
    fs::rename(&tmp, path).map_err(|e| format!("写入 {} 失败：{e}", path.display()))?;
    Ok(())
}

fn cleanup_old_runtimes(runtime_root: &Path, keep: &Path) {
    let Ok(entries) = fs::read_dir(runtime_root) else {
        return;
    };
    for entry in entries.flatten() {
        let path = entry.path();
        if path != keep {
            let _ = fs::remove_dir_all(&path);
        }
    }
}

fn run() -> Result<i32, String> {
    let runtime = runtime_dir()?;
    fs::create_dir_all(&runtime).map_err(|e| format!("创建运行目录失败：{e}"))?;
    if let Some(parent) = runtime.parent() {
        cleanup_old_runtimes(parent, &runtime);
    }

    let inner_exe = runtime.join("lepic-installer-inner.exe");
    let loader_dll = runtime.join("WebView2Loader.dll");
    sync_file(&loader_dll, WEBVIEW2_LOADER)?;
    sync_file(&inner_exe, INNER_EXE)?;

    let args: Vec<String> = env::args().skip(1).collect();
    let mut child = Command::new(&inner_exe)
        .args(&args)
        .spawn()
        .map_err(|e| format!("启动安装器失败：{e}"))?;
    // 等待子进程结束；若子进程在 GUI 模式下被关闭会自行退出
    loop {
        match child.try_wait() {
            Ok(Some(status)) => return Ok(status.code().unwrap_or(1)),
            Ok(None) => sleep(Duration::from_millis(120)),
            Err(e) => return Err(format!("等待安装器退出失败：{e}")),
        }
    }
}

fn main() {
    match run() {
        Ok(code) => exit(code),
        Err(message) => {
            show_error(&format!(
                "{message}\n\n请关闭安全软件后重试，或重新下载安装包。"
            ));
            exit(1);
        }
    }
}
