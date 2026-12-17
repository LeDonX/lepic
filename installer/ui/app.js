(function () {
  'use strict';

  var tauri = window.__TAURI__;
  var invoke = tauri.core.invoke;
  var listen = tauri.event.listen;

  var state = {
    mode: 'install',
    version: '0.0.0',
    existing: null,
    installing: false,
    lastDir: ''
  };

  var views = {
    welcome: document.getElementById('view-welcome'),
    uninstallConfirm: document.getElementById('view-uninstall-confirm'),
    progress: document.getElementById('view-progress'),
    finish: document.getElementById('view-finish'),
    error: document.getElementById('view-error')
  };

  var els = {
    windowTitle: document.getElementById('windowTitle'),
    sidebarFootText: document.getElementById('sidebarFootText'),
    versionPill: document.getElementById('versionPill'),
    progressTitle: document.getElementById('progressTitle'),
    finishTitle: document.getElementById('finishTitle'),
    finishLaunchRow: document.getElementById('finishLaunchRow'),
    uninstallDir: document.getElementById('uninstallDir'),
    uninstallRunningNotice: document.getElementById('uninstallRunningNotice'),
    uninstallCancelBtn: document.getElementById('uninstallCancelBtn'),
    uninstallConfirmBtn: document.getElementById('uninstallConfirmBtn'),
    existingNotice: document.getElementById('existingNotice'),
    existingText: document.getElementById('existingText'),
    installDir: document.getElementById('installDir'),
    browseBtn: document.getElementById('browseBtn'),
    dirHint: document.getElementById('dirHint'),
    optDesktop: document.getElementById('optDesktop'),
    optStartMenu: document.getElementById('optStartMenu'),
    optLaunch: document.getElementById('optLaunch'),
    installBtn: document.getElementById('installBtn'),
    cancelBtn: document.getElementById('cancelBtn'),
    closeBtn: document.getElementById('closeBtn'),
    progressBar: document.getElementById('progressBar'),
    progressFill: document.getElementById('progressFill'),
    progressPercent: document.getElementById('progressPercent'),
    progressStage: document.getElementById('progressStage'),
    progressDetail: document.getElementById('progressDetail'),
    finishLead: document.getElementById('finishLead'),
    finishDir: document.getElementById('finishDir'),
    finishLaunch: document.getElementById('finishLaunch'),
    finishBtn: document.getElementById('finishBtn'),
    errorText: document.getElementById('errorText'),
    errorRetryBtn: document.getElementById('errorRetryBtn'),
    errorCloseBtn: document.getElementById('errorCloseBtn'),
    toast: document.getElementById('toast')
  };

  var toastTimer = null;

  function showToast(text) {
    els.toast.textContent = text;
    els.toast.classList.add('is-show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('is-show');
    }, 2200);
  }

  function showView(name) {
    Object.keys(views).forEach(function (key) {
      views[key].classList.toggle('is-active', key === name);
    });
  }

  function samePath(a, b) {
    return a.replace(/[\\/]+$/, '').toLowerCase() === b.replace(/[\\/]+$/, '').toLowerCase();
  }

  function updateDirHint() {
    var value = els.installDir.value.trim();
    els.dirHint.classList.remove('is-warn');
    if (!value) {
      els.dirHint.textContent = '安装目录不能为空';
      els.dirHint.classList.add('is-warn');
      return;
    }
    if (state.existing) {
      if (samePath(value, state.existing.location)) {
        if (state.existing.version === state.version) {
          els.dirHint.textContent =
            '已安装相同版本 v' + state.version + '，继续将重新安装并覆盖现有文件';
        } else {
          els.dirHint.textContent =
            '将覆盖更新已安装的 LePic v' + state.existing.version + ' 到 v' + state.version;
        }
      } else {
        els.dirHint.textContent =
          '将安装到新目录，原 v' + state.existing.version + ' 保留在 ' + state.existing.location;
      }
      return;
    }
    els.dirHint.textContent = '默认安装到当前用户目录，不需要管理员权限';
  }

  function resetProgress() {
    els.progressFill.style.width = '0%';
    els.progressPercent.textContent = '0%';
    els.progressStage.textContent = '准备安装…';
    els.progressDetail.textContent = '请稍候，不要关闭窗口';
    els.progressBar.setAttribute('aria-valuenow', '0');
  }

  function applyProgress(payload) {
    var percent = Math.max(0, Math.min(100, Number(payload.percent) || 0));
    els.progressFill.style.width = percent + '%';
    els.progressPercent.textContent = percent + '%';
    els.progressBar.setAttribute('aria-valuenow', String(percent));
    if (payload.stage) els.progressStage.textContent = payload.stage;
    if (payload.detail) {
      els.progressDetail.textContent = payload.detail;
    } else if (percent >= 100) {
      els.progressDetail.textContent = '安装已完成';
    }
  }

  function showError(message) {
    state.installing = false;
    els.errorText.textContent = message || '未知错误';
    showView('error');
  }

  function bindEvents() {
    els.installDir.addEventListener('input', updateDirHint);
    els.installDir.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') els.installBtn.click();
    });

    els.browseBtn.addEventListener('click', function () {
      invoke('choose_directory', { current: els.installDir.value.trim() })
        .then(function (picked) {
          if (picked) {
            els.installDir.value = picked;
            updateDirHint();
          }
        })
        .catch(function (err) {
          showToast('无法打开目录选择器：' + String(err));
        });
    });

    els.installBtn.addEventListener('click', function () {
      if (state.installing) return;
      var dir = els.installDir.value.trim();
      if (!dir) {
        updateDirHint();
        showToast('请先选择安装目录');
        return;
      }
      state.installing = true;
      state.lastDir = dir;
      resetProgress();
      showView('progress');
      invoke('start_install', {
        dir: dir,
        desktopShortcut: els.optDesktop.checked,
        startMenuShortcut: els.optStartMenu.checked
      }).catch(function (err) {
        showError(String(err));
      });
    });

    els.cancelBtn.addEventListener('click', closeWindow);
    els.closeBtn.addEventListener('click', closeWindow);
    els.errorCloseBtn.addEventListener('click', closeWindow);

    els.errorRetryBtn.addEventListener('click', function () {
      state.installing = false;
      showView('welcome');
      updateDirHint();
    });

    els.uninstallCancelBtn.addEventListener('click', closeWindow);
    els.uninstallConfirmBtn.addEventListener('click', function () {
      if (state.installing) return;
      state.installing = true;
      els.progressTitle.textContent = '正在卸载 LePic';
      resetProgress();
      showView('progress');
      invoke('start_uninstall').catch(function (err) {
        showError(String(err));
      });
    });

    els.finishBtn.addEventListener('click', function () {
      els.finishBtn.disabled = true;
      invoke('finish', { launch: state.mode === 'install' && els.finishLaunch.checked }).catch(
        function () {
          els.finishBtn.disabled = false;
        }
      );
    });
  }

  function closeWindow() {
    invoke('close_app').catch(function (err) {
      var message = String(err);
      if (message.indexOf('正在安装') >= 0) {
        showToast('正在安装，请稍候');
      } else {
        showToast(message);
      }
    });
  }

  function init() {
    bindEvents();

    listen('install-progress', function (event) {
      applyProgress(event.payload || {});
    });

    listen('install-finished', function (event) {
      var payload = event.payload || {};
      state.installing = false;
      if (!payload.ok) {
        showError(payload.error);
        return;
      }
      if (state.mode === 'uninstall') {
        els.finishTitle.textContent = '卸载完成';
        els.finishLead.textContent = 'LePic 已从电脑移除，感谢使用。';
        els.finishDir.classList.add('is-hidden');
        els.finishLaunchRow.classList.add('is-hidden');
        els.finishBtn.textContent = '完成';
        els.finishBtn.disabled = false;
        showView('finish');
        return;
      }
      state.lastDir = payload.dir || state.lastDir;
      els.finishTitle.textContent = '安装完成';
      els.finishLead.textContent = 'LePic v' + state.version + ' 已成功安装。';
      els.finishDir.classList.remove('is-hidden');
      els.finishLaunchRow.classList.remove('is-hidden');
      els.finishDir.textContent = state.lastDir;
      els.finishDir.title = state.lastDir;
      els.finishLaunch.checked = els.optLaunch.checked;
      els.finishBtn.textContent = '完成';
      els.finishBtn.disabled = false;
      showView('finish');
    });

    invoke('get_initial_state')
      .then(function (initial) {
        state.mode = initial.mode === 'uninstall' ? 'uninstall' : 'install';
        state.version = initial.version;
        state.existing = initial.existing || null;
        state.lastDir = initial.default_dir || '';
        els.versionPill.textContent = 'v' + initial.version;

        if (state.mode === 'uninstall') {
          document.title = '卸载 LePic';
          els.windowTitle.textContent = '卸载程序';
          els.sidebarFootText.innerHTML = '仅移除程序文件<br />保留个人数据';
          els.uninstallDir.textContent = state.lastDir;
          els.uninstallDir.title = state.lastDir;
          if (initial.app_running) {
            els.uninstallRunningNotice.classList.remove('is-hidden');
          }
          showView('uninstallConfirm');
          return;
        }

        els.installDir.value = initial.default_dir || '';
        els.finishLaunch.checked = true;

        if (state.existing) {
          var text = '检测到已安装的 LePic v' + (state.existing.version || '未知版本');
          if (state.existing.version === initial.version) {
            text += '，继续将重新安装并覆盖现有程序文件。';
          } else {
            text += '，继续安装将把它覆盖更新到 v' + initial.version + '。';
          }
          if (initial.app_running) text += ' LePic 当前正在运行，安装时会自动关闭。';
          els.existingText.textContent = text;
          els.existingNotice.classList.remove('is-hidden');
        } else if (initial.app_running) {
          els.existingText.textContent = '检测到 LePic 正在运行，安装时会自动关闭它。';
          els.existingNotice.classList.remove('is-hidden');
        }
        updateDirHint();
      })
      .catch(function (err) {
        showError('读取初始状态失败：' + String(err));
      })
      .then(function () {
        return invoke('frontend_ready');
      })
      .catch(function () {
        /* 忽略 */
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
