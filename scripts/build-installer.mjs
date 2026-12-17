// 构建 LePic 自研安装器：electron 载荷打包 → 内嵌进 Tauri 安装器 → 生成 latest.yml（兼容 electron-updater）
// 用法：node scripts/build-installer.mjs [--skip-app]
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const skipApp = args.includes('--skip-app');

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const version = pkg.version;
const releaseDir = path.join(root, 'release');
const unpackedDir = path.join(releaseDir, 'win-unpacked');
const installerDir = path.join(root, 'installer');
const payloadDir = path.join(installerDir, 'src-tauri', 'payload');

function buildEnv() {
  const extraPaths = [
    path.join(os.homedir(), '.cargo', 'bin'),
    path.join(os.homedir(), '.local', 'share', 'lepic-toolchain', 'shim'),
    path.join(os.homedir(), '.local', 'share', 'lepic-toolchain', 'msys-mingw', 'mingw64', 'bin'),
    path.join(
      os.homedir(),
      '.rustup',
      'toolchains',
      'stable-x86_64-pc-windows-gnu',
      'lib',
      'rustlib',
      'x86_64-pc-windows-gnu',
      'bin',
      'self-contained'
    )
  ].filter((p) => fs.existsSync(p));
  const env = { ...process.env };
  env.PATH = [...extraPaths, env.PATH || ''].join(path.delimiter);
  env.ELECTRON_MIRROR = env.ELECTRON_MIRROR || 'https://npmmirror.com/mirrors/electron/';
  // 三个 Rust crate 共享同一 target 目录，复用 tauri 依赖编译产物并节省磁盘
  env.CARGO_TARGET_DIR = path.join(installerDir, 'target');
  env.CARGO_INCREMENTAL = '0';
  return env;
}

const env = buildEnv();

function run(command, cmdArgs, options = {}) {
  console.log(`\n> ${command} ${cmdArgs.join(' ')}`);
  const result = spawnSync(command, cmdArgs, {
    cwd: options.cwd || root,
    env: options.env || env,
    stdio: 'inherit',
    shell: options.shell ?? false
  });
  if (result.error) {
    throw new Error(`${command} 启动失败：${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`${command} ${cmdArgs.join(' ')} 失败（exit ${result.status}）`);
  }
}

function syncVersionInFile(file, pattern, replacement) {
  const content = fs.readFileSync(file, 'utf8');
  if (!pattern.test(content)) throw new Error(`无法在 ${file} 中定位版本号`);
  fs.writeFileSync(file, content.replace(pattern, replacement));
}

// 1. 构建渲染层并产出 win-unpacked（等价于 pnpm dist 的 dir 目标）
if (!skipApp) {
  const electronViteBin = path.join(root, 'node_modules', 'electron-vite', 'bin', 'electron-vite.js');
  const electronBuilderBin = path.join(root, 'node_modules', 'electron-builder', 'cli.js');
  run(process.execPath, [electronViteBin, 'build']);
  run(process.execPath, [electronBuilderBin, '--win', '--dir']);
}
if (!fs.existsSync(path.join(unpackedDir, 'LePic.exe'))) {
  throw new Error(
    `未找到 ${path.join(unpackedDir, 'LePic.exe')}，请先执行 pnpm build && electron-builder --win --dir`
  );
}

// 2. 写入 app-update.yml（electron-builder --dir 不会生成，NSIS 目标才会写）
const resourcesDir = path.join(unpackedDir, 'resources');
fs.writeFileSync(
  path.join(resourcesDir, 'app-update.yml'),
  [
    'provider: github',
    'owner: LeDonX',
    'repo: lepic',
    'updaterCacheDirName: lepic-updater',
    ''
  ].join('\n'),
  'utf8'
);

// 3. 打包载荷 zip（bsdtar 支持 zip 输出）
fs.rmSync(payloadDir, { recursive: true, force: true });
fs.mkdirSync(payloadDir, { recursive: true });
const appZip = path.join(payloadDir, 'app.zip');
const tarExe = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
run(tarExe, ['-a', '-c', '-f', appZip, '-C', unpackedDir, '.']);
console.log(`载荷：${(fs.statSync(appZip).size / 1024 / 1024).toFixed(1)} MB`);

// 4. 同步版本号到 Tauri 配置与 Cargo.toml
const syncTomlVersion = (file) =>
  syncVersionInFile(file, /(\[package\][\s\S]*?\nversion = )"[^"]+"/, `$1"${version}"`);
syncVersionInFile(
  path.join(installerDir, 'src-tauri', 'tauri.conf.json'),
  /"version":\s*"[^"]+"/,
  `"version": "${version}"`
);
syncTomlVersion(path.join(installerDir, 'src-tauri', 'Cargo.toml'));
syncVersionInFile(
  path.join(installerDir, 'uninstaller', 'tauri.conf.json'),
  /"version":\s*"[^"]+"/,
  `"version": "${version}"`
);
syncTomlVersion(path.join(installerDir, 'uninstaller', 'Cargo.toml'));
syncTomlVersion(path.join(installerDir, 'launcher', 'Cargo.toml'));

// 5. 定位 WebView2Loader.dll（windows-gnu 工具链需要它与 exe 同目录）
const cargoSrc = path.join(os.homedir(), '.cargo', 'registry', 'src');
let loaderDll = null;
if (fs.existsSync(cargoSrc)) {
  for (const registry of fs.readdirSync(cargoSrc)) {
    const registryDir = path.join(cargoSrc, registry);
    if (!fs.statSync(registryDir).isDirectory()) continue;
    for (const crate of fs.readdirSync(registryDir)) {
      if (!crate.startsWith('webview2-com-sys-')) continue;
      const candidate = path.join(registryDir, crate, 'x64', 'WebView2Loader.dll');
      if (fs.existsSync(candidate)) loaderDll = candidate;
    }
  }
}
if (!loaderDll)
  throw new Error('未在 cargo registry 中找到 webview2-com-sys 的 x64/WebView2Loader.dll');
fs.copyFileSync(loaderDll, path.join(payloadDir, 'WebView2Loader.dll'));

// 6. 构建卸载器（Tauri v2 界面），连同 WebView2Loader.dll 一起嵌入安装器
const uninstallerDir = path.join(installerDir, 'uninstaller');
run('cargo', ['build', '--release', '--manifest-path', path.join(uninstallerDir, 'Cargo.toml')]);
const rustTargetDir = path.join(installerDir, 'target');
const uninstallerExe = path.join(rustTargetDir, 'release', 'lepic-uninstaller.exe');
fs.copyFileSync(uninstallerExe, path.join(payloadDir, 'uninstaller.exe'));

// 7. 构建安装器（内嵌 app.zip + uninstaller.exe + WebView2Loader.dll）
const tauriDir = path.join(installerDir, 'src-tauri');
run('cargo', ['build', '--release', '--manifest-path', path.join(tauriDir, 'Cargo.toml')]);
const installerExe = path.join(rustTargetDir, 'release', 'lepic-installer.exe');

// 8. 单文件外壳：内嵌 Tauri 安装器与 WebView2Loader.dll
const launcherDir = path.join(installerDir, 'launcher');
const launcherPayload = path.join(launcherDir, 'payload');
fs.mkdirSync(launcherPayload, { recursive: true });
fs.copyFileSync(installerExe, path.join(launcherPayload, 'installer-inner.exe'));
fs.copyFileSync(loaderDll, path.join(launcherPayload, 'WebView2Loader.dll'));
run('cargo', ['build', '--release', '--manifest-path', path.join(launcherDir, 'Cargo.toml')]);
const outName = `LePic-Setup-${version}.exe`;
const outPath = path.join(releaseDir, outName);
fs.mkdirSync(releaseDir, { recursive: true });
fs.copyFileSync(path.join(rustTargetDir, 'release', 'lepic-setup.exe'), outPath);

// 8. 生成 latest.yml（electron-updater 通过它校验 sha512 并下载更新）
const bytes = fs.readFileSync(outPath);
const sha512 = createHash('sha512').update(bytes).digest('base64');
const latestYml = [
  `version: ${version}`,
  'files:',
  `  - url: ${outName}`,
  `    sha512: ${sha512}`,
  `    size: ${bytes.length}`,
  `path: ${outName}`,
  `sha512: ${sha512}`,
  `releaseDate: '${new Date().toISOString()}'`,
  ''
].join('\n');
fs.writeFileSync(path.join(releaseDir, 'latest.yml'), latestYml, 'utf8');

console.log(`\n安装器：${outPath}（${(bytes.length / 1024 / 1024).toFixed(1)} MB）`);
console.log(`更新元数据：${path.join(releaseDir, 'latest.yml')}`);
