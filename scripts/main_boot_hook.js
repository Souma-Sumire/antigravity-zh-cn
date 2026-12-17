'use strict';

const electron = require('electron');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

if (!global.__AGY_ZH_CN_MAIN_HOOK_LOADED__) {
  global.__AGY_ZH_CN_MAIN_HOOK_LOADED__ = true;

  const {
    PLUGIN_CONFIG_PATH: pluginConfigPath,
    readConfigJson,
    saveConfigPatch,
    loadPluginUpdater: loadPluginUpdaterFromDirs
  } = require('./shared_utils');
  const pluginScriptsDir = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'zh-cn-ui', 'scripts');
  let cachedLanguageConfig = null;
  let cachedTitleTranslateEnabled = null;
  let cachedPluginConfigMtime = -1;
  let cachedPluginEnabled = true;

  function isPluginEnabled() {
    try {
      if (!fs.existsSync(pluginConfigPath)) {
        cachedPluginConfigMtime = -1;
        cachedPluginEnabled = true;
        return true;
      }
      const stat = fs.statSync(pluginConfigPath);
      if (stat.mtimeMs !== cachedPluginConfigMtime) {
        cachedPluginConfigMtime = stat.mtimeMs;
        const cfg = readConfigJson(pluginConfigPath);
        const pluginCfg = cfg.plugins && cfg.plugins['zh-cn-ui'];
        cachedPluginEnabled = !(pluginCfg && pluginCfg.enabled === false);
      }
      return cachedPluginEnabled;
    } catch (_) {
      return cachedPluginEnabled;
    }
  }

  function isActiveZhCn() {
    return isPluginEnabled() && getLanguageConfig() === 'zh-CN';
  }

  function isTitleTranslateConfigEnabled() {
    if (process.env.AGY_DISABLE_REMOTE_TRANSLATE === '1' || process.env.AGY_OFFLINE === '1') {
      return false;
    }
    if (process.env.AGY_ENABLE_REMOTE_TITLE_TRANSLATION === '1') return true;
    if (cachedTitleTranslateEnabled === null) {
      cachedTitleTranslateEnabled = Boolean(readConfigJson().enableRemoteTitleTranslation);
    }
    return cachedTitleTranslateEnabled;
  }

  function saveTitleTranslateConfig(enabled) {
    const normalized = Boolean(enabled);
    cachedTitleTranslateEnabled = normalized;
    saveConfigPatch({ enableRemoteTitleTranslation: normalized });
    process.env.AGY_ENABLE_REMOTE_TITLE_TRANSLATION = normalized ? '1' : '0';
  }

  function getLanguageConfig() {
    if (cachedLanguageConfig === null) {
      cachedLanguageConfig = readConfigJson().language === 'en-US' ? 'en-US' : 'zh-CN';
    }
    return cachedLanguageConfig;
  }

  function saveLanguageConfig(lang) {
    const normalized = lang === 'en-US' ? 'en-US' : 'zh-CN';
    cachedLanguageConfig = normalized;
    saveConfigPatch({ language: normalized });
  }

  const MENU_MAP = {
    'Copy Project Name': '复制项目名称',
    'Project Settings': '项目设置',
    'Delete Project': '删除项目',
    'Archive Project': '归档项目',
    'Unarchive Project': '取消归档项目',
    'Move to Project': '移动到项目',
    'Remove from Project': '从项目中移除',
    'Copy Workspace Name': '复制工作区名称',
    'Workspace Settings': '工作区设置',
    'Delete Workspace': '删除工作区',
    'Archive Workspace': '归档工作区',
    'Unarchive Workspace': '取消归档工作区',
    'Copy Folder Name': '复制文件夹名称',
    'Edit Folder Name': '编辑文件夹名称',
    'Delete Folder': '删除文件夹',
    'Copy Group Name': '复制分组名称',
    'Rename Group': '重命名分组',
    'Delete Group': '删除分组',
    'Rename': '重命名',
    'Pin': '置顶',
    'Unpin': '取消置顶',
    'Mark Unread': '标记为未读',
    'Mark Read': '标记为已读',
    'Mark as Unread': '标记为未读',
    'Mark as Read': '标记为已读',
    'Split': '分屏',
    'Archive': '归档',
    'Unarchive': '取消归档',
    'Archive Conversation': '归档对话',
    'Unarchive Conversation': '取消归档对话',
    'Conversation Archived': '对话已归档',
    'Conversation Unarchived': '对话已取消归档',
    'Project archived': '项目已归档',
    'Project Archived': '项目已归档',
    'Workspace archived': '工作区已归档',
    'Workspace Archived': '工作区已归档',
    'Delete Conversation': '删除对话',
    'Projects (Archived)': '项目 (已归档)',
    'Workspaces (Archived)': '工作区 (已归档)',
    'Conversations (Archived)': '对话 (已归档)',
    'Marked 1 conversation as read': '已将 1 个对话标记为已读',
    'Marked 1 conversation as unread': '已将 1 个对话标记为未读',
    'Only the conversation will be rewound; your files will be left as-is.': '仅撤回对话；您的文件将保持原样。',
    'Right': '向右',
    'Down': '向下',
    'Up': '向上',
    'Left': '向左',
    'Split Right': '向右分屏',
    'Split Down': '向下分屏',
    'Split Up': '向上分屏',
    'Split Left': '向左分屏',
    'Move to New Window': '移动到新窗口',
    'Open in New Window': '在新窗口中打开',
    'Duplicate': '创建副本',
    'Duplicate Conversation': '创建对话副本',
    'Copy Conversation Name': '复制对话名称',
    'Copy Conversation ID': '复制对话 ID',
    'Copy Conversation Link': '复制对话链接',
    'Restore': '恢复',
    'Restore Conversation': '恢复对话',
    'Delete Permanently': '永久删除',
    'Permanently Delete': '永久删除',
    'Delete Permanently...': '永久删除...',
    'Permanently Delete...': '永久删除...',
    'Delete Conversation Permanently': '永久删除对话',
    'Permanently Delete Conversation': '永久删除对话',
    'Move Up': '上移',
    'Move Down': '下移',
    'Show in File Explorer': '在文件资源管理器中显示',
    'Reveal in Finder': '在访达中显示',
    'Show in File Manager': '在文件管理器中显示',
    'Open in Cider': '在 Cider 中打开',
    'Open in VS Code': '在 VS Code 中打开',
    'Conversation ID': '对话 ID',
    'Conversation Name': '对话名称',
    'Replace with New': '替换为新对话',
    'Remove from Split': '从分屏中移除',
    'File': '文件(F)',
    'Edit': '编辑(E)',
    'View': '视图(V)',
    'Window': '窗口(W)',
    'Help': '帮助(H)',
    'New Window': '新建窗口',
    'Connect to WSL': '连接到 WSL',
    'Reopen Locally': '在本地重新打开',
    'Docs': '官方文档',
    'Check for Updates': '检查更新',
    'Checking for Updates...': '正在检查更新...',
    'Downloading Update...': '正在下载更新...',
    'Restart to Update': '重启以完成更新',
    'Quit': '退出',
    'Exit': '退出',
    'No agents running': '无运行中的 Agent',
    'Open Antigravity': '打开 Antigravity',
    'Undo': '撤销',
    'Redo': '重做',
    'Cut': '剪切',
    'Copy': '复制',
    'Paste': '粘贴',
    'Delete': '删除',
    'Select All': '全选',
    'Reload': '重新加载',
    'Force Reload': '强制重新加载',
    'Toggle Developer Tools': '切换开发者工具',
    'Actual Size': '实际大小',
    'Reset Zoom': '重置缩放',
    'Zoom In': '放大',
    'Zoom Out': '缩小',
    'Toggle Full Screen': '切换全屏',
    'Minimize': '最小化',
    'Zoom': '缩放',
    'Close': '关闭',
    'Back': '后退',
    'Forward': '前进',
    'Settings': '设置',
    'Copy Link': '复制链接',
    'Copy Link Address': '复制链接地址',
    'Copy Image': '复制图片',
    'Open in': '打开方式',
    'Open In': '打开方式',
    'Open in Side Panel': '在侧边面板中打开',
    'Open in External Browser': '在外部浏览器中打开',
    'Open in New Tab': '在新标签页中打开',
    'Open in Built-in Browser': '在内置浏览器中打开',
    'Side Panel': '侧边面板',
    'Side Panel (Default)': '侧边面板 (默认)',
    'External Browser': '外部浏览器',
    'External Browser (Default)': '外部浏览器 (默认)',
    'Built-in Browser': '内置浏览器',
    'Built-in Browser (Default)': '内置浏览器 (默认)',
    'New Tab': '新标签页',
    'New Tab (Default)': '新标签页 (默认)',
    'Add to Chat': '添加到对话',
    'Quote Selection': '引用选中内容',
    'Open in Code Search': '在代码搜索中打开',
    'Comment on Selection': '评论选中内容',
    'Connect to WSL': '连接到 WSL',
    'Reopen Locally': '在本地重新打开',
    'Connect to SSH Host': '连接到 SSH 主机',
    'Connect to SSH Host…': '连接到 SSH 主机…',
    'Stop SSH Server…': '停止 SSH 服务…',
    'Stop SSH server': '停止 SSH 服务',
    'Switch to This Computer': '切换到此电脑',
    'Connection info…': '连接信息…',
    'Connection info': '连接信息',
    'Select Download Folder': '选择下载文件夹',
    'Choose an SSH config file': '选择 SSH 配置文件',
    'Choose a Passkey': '选择通行密钥 (Passkey)',
    'Passkeys': '通行密钥 (Passkey)',
    'Connect a device': '连接设备'
  };

  const ROLE_MAP = {
    'filemenu': '文件(F)',
    'editmenu': '编辑(E)',
    'viewmenu': '视图(V)',
    'windowmenu': '窗口(W)',
    'help': '帮助(H)',
    'undo': '撤销',
    'redo': '重做',
    'cut': '剪切',
    'copy': '复制',
    'paste': '粘贴',
    'delete': '删除',
    'selectall': '全选',
    'reload': '重新加载',
    'forcereload': '强制重新加载',
    'toggledevtools': '切换开发者工具',
    'resetzoom': '实际大小',
    'zoomin': '放大',
    'zoomout': '缩小',
    'togglefullscreen': '切换全屏',
    'minimize': '最小化',
    'zoom': '缩放',
    'close': '关闭',
    'quit': '退出'
  };

  const TOP_MENU_ROLES = new Set(['filemenu', 'editmenu', 'viewmenu', 'windowmenu', 'help']);
  const TOP_MENU_LABELS = new Set(['File', 'Edit', 'View', 'Window', 'Help']);

  function translateLabelString(rawLabel) {
    if (typeof rawLabel !== 'string' || !rawLabel) return rawLabel;
    const clean = rawLabel.replace(/&/g, '');
    if (MENU_MAP[clean]) return MENU_MAP[clean];
    const tabIndex = clean.indexOf('\t');
    if (tabIndex !== -1) {
      const mainPart = clean.substring(0, tabIndex).trim();
      const extra = clean.substring(tabIndex);
      const trans = translateLabelString(mainPart);
      if (trans) return trans + extra;
    }
    const copyNameMatch = clean.match(/^Copy\s+(Project|Workspace|Folder|Group|Conversation)\s+Name$/i);
    if (copyNameMatch) {
      const nounMap = { project: '项目', workspace: '工作区', folder: '文件夹', group: '分组', conversation: '对话' };
      return `复制${nounMap[copyNameMatch[1].toLowerCase()] || copyNameMatch[1]}名称`;
    }
    const settingsMatch = clean.match(/^(Project|Workspace)\s+Settings$/i);
    if (settingsMatch) {
      return `${settingsMatch[1].toLowerCase() === 'project' ? '项目' : '工作区'}设置`;
    }
    const deleteMatch = clean.match(/^Delete\s+(Project|Workspace|Folder|Group|Conversation)$/i);
    if (deleteMatch) {
      const nounMap = { project: '项目', workspace: '工作区', folder: '文件夹', group: '分组', conversation: '对话' };
      return `删除${nounMap[deleteMatch[1].toLowerCase()] || deleteMatch[1]}`;
    }
    const deletePermMatch = clean.match(/^(?:Delete\s+(.+)\s+Permanently|Permanently\s+Delete\s+(.+))$/i);
    if (deletePermMatch) {
      const noun = (deletePermMatch[1] || deletePermMatch[2] || '').trim();
      const nounMap = { project: '项目', workspace: '工作区', folder: '文件夹', group: '分组', conversation: '对话' };
      return `永久删除${nounMap[noun.toLowerCase()] || noun}`;
    }
    const archiveMatch = clean.match(/^Archive\s+(Project|Workspace|Folder|Group|Conversation)$/i);
    if (archiveMatch) {
      const nounMap = { project: '项目', workspace: '工作区', folder: '文件夹', group: '分组', conversation: '对话' };
      return `归档${nounMap[archiveMatch[1].toLowerCase()] || archiveMatch[1]}`;
    }
    const unarchiveMatch = clean.match(/^Unarchive\s+(Project|Workspace|Folder|Group|Conversation)$/i);
    if (unarchiveMatch) {
      const nounMap = { project: '项目', workspace: '工作区', folder: '文件夹', group: '分组', conversation: '对话' };
      return `取消归档${nounMap[unarchiveMatch[1].toLowerCase()] || unarchiveMatch[1]}`;
    }
    const archivedMatch = clean.match(/^(Project|Workspace|Folder|Group|Conversation)s?\s+\(Archived\)$/i);
    if (archivedMatch) {
      const nounMap = { project: '项目', workspace: '工作区', folder: '文件夹', group: '分组', conversation: '对话' };
      return `${nounMap[archivedMatch[1].toLowerCase()] || archivedMatch[1]} (已归档)`;
    }
    const renameMatch = clean.match(/^Rename\s+(Project|Workspace|Folder|Group|Conversation)$/i);
    if (renameMatch) {
      const nounMap = { project: '项目', workspace: '工作区', folder: '文件夹', group: '分组', conversation: '对话' };
      return `重命名${nounMap[renameMatch[1].toLowerCase()] || renameMatch[1]}`;
    }
    const pinMatch = clean.match(/^Pin\s+(Conversation|Tab)$/i);
    if (pinMatch) {
      return pinMatch[1].toLowerCase() === 'conversation' ? '置顶对话' : '固定标签页';
    }
    const unpinMatch = clean.match(/^Unpin\s+(Conversation|Tab)$/i);
    if (unpinMatch) {
      return unpinMatch[1].toLowerCase() === 'conversation' ? '取消置顶对话' : '取消固定标签页';
    }
    const agentMatch = clean.match(/^(\d+)\s+agents?\s+running$/i);
 if (agentMatch) return `${agentMatch[1]} 个 Agent 运行中`;
    const openMatch = clean.match(/^Open\s+(File|Folder|Workspace|Recent|Settings|Terminal|Output|Window)\b(.*)$/i);
    if (openMatch && !MENU_MAP[clean]) {
      const targetWord = openMatch[1].toLowerCase();
      const wordMap = {
        file: '文件',
        folder: '文件夹',
        workspace: '工作区',
        recent: '最近项',
        settings: '设置',
        terminal: '终端',
        output: '输出',
        window: '窗口'
      };
      return '打开' + (wordMap[targetWord] || openMatch[1]) + (openMatch[2] || '');
    }
    return null;
  }

  function findPropertyDescriptorOnProto(obj, prop) {
    let proto = Object.getPrototypeOf(obj);
    while (proto && proto !== Object.prototype) {
      const desc = Object.getOwnPropertyDescriptor(proto, prop);
      if (desc) return desc;
      proto = Object.getPrototypeOf(proto);
    }
    return null;
  }

  function attachMutableLabelAccessor(menuInstance) {
    if (!menuInstance || !Array.isArray(menuInstance.items)) return menuInstance;
    for (const item of menuInstance.items) {
      if (item && item.id === 'running-agents' && !item.__agyMutableLabelAttached) {
        const translateAgentLabel = (lbl) => {
          if (getLanguageConfig() !== 'zh-CN') return lbl;
          if (!lbl || typeof lbl !== 'string') return lbl;
          const trimmed = lbl.trim();
          return translateLabelString(trimmed) || MENU_MAP[trimmed] || lbl;
        };

        try {
          const origDesc = findPropertyDescriptorOnProto(item, 'label');
          if (origDesc && typeof origDesc.get === 'function' && typeof origDesc.set === 'function') {
            const initial = translateAgentLabel(origDesc.get.call(item) || 'No agents running');
            if (initial && initial !== origDesc.get.call(item)) {
              origDesc.set.call(item, initial);
            }
            Object.defineProperty(item, 'label', {
              get() {
                return origDesc.get.call(this);
              },
              set(val) {
                origDesc.set.call(this, translateAgentLabel(val));
              },
              configurable: true,
              enumerable: true
            });
            item.__agyMutableLabelAttached = true;
          }
        } catch (_) {}
      }
    }
    return menuInstance;
  }

  const MENU_ITEM_KEYS = [
    'id', 'type', 'role', 'label', 'sublabel', 'toolTip',
    'accelerator', 'enabled', 'visible', 'checked', 'click', 'submenu'
  ];

  function translateMenuItemOrTemplate(item, translateTopLevel) {
    if (!item || typeof item !== 'object') return item;
    const copy = Object.assign({}, item);
    for (const key of MENU_ITEM_KEYS) {
      if (copy[key] === undefined && item[key] !== undefined) {
        copy[key] = item[key];
      }
    }

    const origLabel = copy.label;
    if (typeof item.click === 'function') {
      copy.click = function (menuItem, browserWindow, event) {
        const proxyItem = menuItem ? Object.create(menuItem, {
          label: { value: origLabel || menuItem.label, enumerable: true }
        }) : { label: origLabel };
        return item.click(proxyItem, browserWindow, event);
      };
    }

    const cleanLabel = typeof copy.label === 'string' ? copy.label.replace(/&/g, '') : '';
    const roleKey = typeof copy.role === 'string' ? copy.role.toLowerCase() : '';
    const isTopMenu = TOP_MENU_ROLES.has(roleKey) || TOP_MENU_LABELS.has(cleanLabel);

    if (!isTopMenu || translateTopLevel) {
      const translated = translateLabelString(cleanLabel);
      if (translated) {
        copy.label = translated;
      } else if (roleKey && ROLE_MAP[roleKey]) {
        copy.label = ROLE_MAP[roleKey];
      }
    }

    if (Array.isArray(item.submenu)) {
      copy.submenu = item.submenu.map((sub) => translateMenuItemOrTemplate(sub, false));
    } else if (item.submenu && Array.isArray(item.submenu.items)) {
      copy.submenu = item.submenu.items.map((sub) => translateMenuItemOrTemplate(sub, false));
    }

    if (translateTopLevel && roleKey && TOP_MENU_ROLES.has(roleKey) && Array.isArray(copy.submenu)) {
      delete copy.role;
    }

    return copy;
  }

  function translateMenuTemplate(items, translateTopLevel) {
    if (!Array.isArray(items)) return items;
    return items.map((item) => translateMenuItemOrTemplate(item, translateTopLevel));
  }

  try {
    if (electron.Menu && typeof electron.Menu.buildFromTemplate === 'function') {
      const origBuildFromTemplate = electron.Menu.buildFromTemplate.bind(electron.Menu);

      electron.Menu.buildFromTemplate = function (template) {
        let translatedTemplate = template;
        if (isActiveZhCn()) {
          try {
            translatedTemplate = translateMenuTemplate(template, false);
          } catch (_) {
            translatedTemplate = template;
          }
        }
        const menu = origBuildFromTemplate(translatedTemplate);
        try {
          return attachMutableLabelAccessor(menu);
        } catch (_) {
          return menu;
        }
      };

      if (typeof electron.Menu.setApplicationMenu === 'function') {
        const origSetApplicationMenu = electron.Menu.setApplicationMenu.bind(electron.Menu);
        electron.Menu.setApplicationMenu = function (menu) {
          if (isActiveZhCn() && menu && Array.isArray(menu.items)) {
            try {
              const rebuilt = origBuildFromTemplate(translateMenuTemplate(menu.items, true));
              return origSetApplicationMenu(rebuilt);
            } catch (_) {}
          }
          return origSetApplicationMenu(menu);
        };
      }

      function translateMenuItemsInPlace(menuInstance) {
        if (!menuInstance || !Array.isArray(menuInstance.items)) return;
        for (const item of menuInstance.items) {
          if (!item || typeof item !== 'object') continue;
          try {
            const cleanLabel = typeof item.label === 'string' ? item.label.replace(/&/g, '') : '';
            const roleKey = typeof item.role === 'string' ? item.role.toLowerCase() : '';
            const translated = translateLabelString(cleanLabel) || (roleKey && ROLE_MAP[roleKey]) || '';
            if (translated && translated !== item.label) {
              item.label = translated;
            }
          } catch (_) {}
          if (item.submenu && Array.isArray(item.submenu.items)) {
            translateMenuItemsInPlace(item.submenu);
          }
        }
      }

      if (electron.Tray && electron.Tray.prototype && typeof electron.Tray.prototype.setContextMenu === 'function') {
        const origSetContextMenu = electron.Tray.prototype.setContextMenu;
        electron.Tray.prototype.setContextMenu = function (menu) {
          try {
            if (menu && Array.isArray(menu.items)) {
              attachMutableLabelAccessor(menu);
              if (isActiveZhCn()) {
                translateMenuItemsInPlace(menu);
              }
            }
          } catch (_) {}
          return origSetContextMenu.call(this, menu);
        };
      }
    }
  } catch (_) {}

  const DIALOG_TEXT_MAP = {
    'Confirm Quit': '确认退出',
    'Are you sure you want to quit?': '确定要退出 Antigravity 吗？',
    'There may be agents or background tasks running.': '当前可能仍有 Agent 或后台任务正在运行。',
    'Check for Updates': '检查更新',
    'No updates available': '当前已是最新版本',
    'Open workspace': '打开工作区',
    'Open workspaces': '打开工作区',
    'Cannot open folder': '无法打开文件夹',
    'Folder is on the Windows filesystem': '文件夹位于 Windows 文件系统中',
    'WSL distro not found': '未找到 WSL 发行版',
    'Antigravity opened on Windows instead.': '已改为在 Windows 本地环境中打开 Antigravity。',
    'Cancel': '取消',
    'Quit': '退出',
    'OK': '确定',
    'Delete': '删除',
    'Delete Permanently': '永久删除',
    'Delete conversation permanently?': '永久删除对话？',
    'Are you sure you want to permanently delete this conversation?': '确定要永久删除此对话吗？',
    'Are you sure you want to permanently delete this conversation? This action cannot be undone.': '确定要永久删除此对话吗？此操作无法撤销。',
    'Are you sure you want to delete this conversation permanently? This action cannot be undone.': '确定要永久删除此对话吗？此操作无法撤销。',
    'Select Download Folder': '选择下载文件夹',
    'Choose an SSH config file': '选择 SSH 配置文件',
    'SSH connection failed': 'SSH 连接失败',
    'Stop SSH server': '停止 SSH 服务',
    'Stop Server': '停止服务',
    'Agents running on this host will stop and its window will close.': '在此主机上运行的 Agent 将停止，且其窗口将关闭。',
    'Reconnect first, then stop its server.': '请先重新连接，然后再停止其服务。',
    'Sign in': '登录',
    'Sign In': '登录',
    'Continue only if you just chose to sign in with your organization': '仅当您刚刚选择使用组织账号登录时才继续操作',
    'The connection was closed before it finished.': '连接在完成前已关闭。',
    'Choose a Passkey': '选择通行密钥 (Passkey)',
    'Select a passkey account to continue:': '选择一个通行密钥账号以继续：',
    'Reconnect failed': '重新连接失败',
    'Could not stop the SSH server': '无法停止 SSH 服务'
  };

  function translateDialogOptions(opts) {
    if (!isActiveZhCn()) return opts;
    if (!opts || typeof opts !== 'object') return opts;
    const copy = Object.assign({}, opts);
    if (typeof copy.title === 'string' && DIALOG_TEXT_MAP[copy.title]) {
      copy.title = DIALOG_TEXT_MAP[copy.title];
    }
    if (typeof copy.message === 'string' && DIALOG_TEXT_MAP[copy.message]) {
      copy.message = DIALOG_TEXT_MAP[copy.message];
    }
    if (typeof copy.detail === 'string' && DIALOG_TEXT_MAP[copy.detail]) {
      copy.detail = DIALOG_TEXT_MAP[copy.detail];
    }
    if (Array.isArray(copy.buttons)) {
      copy.buttons = copy.buttons.map((b) => (typeof b === 'string' && DIALOG_TEXT_MAP[b] ? DIALOG_TEXT_MAP[b] : b));
    }
    return copy;
  }

  try {
    if (electron.dialog) {
      for (const method of ['showMessageBox', 'showMessageBoxSync', 'showOpenDialog', 'showOpenDialogSync', 'showSaveDialog', 'showSaveDialogSync']) {
        if (typeof electron.dialog[method] === 'function') {
          const origFn = electron.dialog[method].bind(electron.dialog);
          electron.dialog[method] = function (winOrOpts, maybeOpts, ...rest) {
            if (maybeOpts && typeof maybeOpts === 'object') {
              return origFn(winOrOpts, translateDialogOptions(maybeOpts), ...rest);
            }
            if (arguments.length <= 1) {
              const isBrowserWindow = electron.BrowserWindow && winOrOpts instanceof electron.BrowserWindow;
              if (winOrOpts && typeof winOrOpts === 'object' && !isBrowserWindow) {
                return origFn(translateDialogOptions(winOrOpts));
              }
              return arguments.length === 0 ? origFn() : origFn(winOrOpts);
            }
            return origFn(winOrOpts, maybeOpts, ...rest);
          };
        }
      }
      if (typeof electron.dialog.showErrorBox === 'function') {
        const origShowErrorBox = electron.dialog.showErrorBox.bind(electron.dialog);
        electron.dialog.showErrorBox = function (title, content) {
          const isZh = isActiveZhCn();
          const nextTitle = isZh && typeof title === 'string' && DIALOG_TEXT_MAP[title] ? DIALOG_TEXT_MAP[title] : title;
          const nextContent = isZh && typeof content === 'string' && DIALOG_TEXT_MAP[content] ? DIALOG_TEXT_MAP[content] : content;
          return origShowErrorBox(nextTitle, nextContent);
        };
      }
    }
  } catch (_) {}

  function translateNotificationTextInMain(text) {
    if (!isActiveZhCn()) return text;
    if (!text || typeof text !== 'string') return text;
    const s = text.trim();
    if (!s) return text;

    if (/^Agent finished:\s*/i.test(s)) {
      const rest = s.replace(/^Agent finished:\s*/i, '').trim();
      let transRest = rest;
      if (isTitleTranslateConfigEnabled()) {
        try {
          const cachePath = path.join(os.homedir(), '.gemini', 'antigravity', 'title_api_cache.json');
          if (fs.existsSync(cachePath)) {
            const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
            if (cache[rest]) transRest = cache[rest];
          }
        } catch (_) {}
      }
      return `Agent 已完成：${transRest}`;
    }
    if (/^Subagent finished:\s*/i.test(s)) {
      const rest = s.replace(/^Subagent finished:\s*/i, '').trim();
      return `子 Agent 已完成：${rest}`;
    }
    if (/^Task finished:\s*/i.test(s)) {
      const rest = s.replace(/^Task finished:\s*/i, '').trim();
      return `任务已完成：${rest}`;
    }
    if (/^Finished:\s*/i.test(s)) {
      const rest = s.replace(/^Finished:\s*/i, '').trim();
      return `已完成：${rest}`;
    }
    if (/^Agent finished\s*(?:\.|$)/i.test(s)) {
      return s.endsWith('.') ? 'Agent 已完成。' : 'Agent 已完成';
    }
    if (/^Subagent finished\s*(?:\.|$)/i.test(s)) {
      return s.endsWith('.') ? '子 Agent 已完成。' : '子 Agent 已完成';
    }
    if (/^Task finished\s*(?:\.|$)/i.test(s)) {
      return s.endsWith('.') ? '任务已完成。' : '任务已完成';
    }
    if (/^Finished\s*(?:\.|$)/i.test(s)) {
      return s.endsWith('.') ? '已完成。' : '已完成';
    }
    if (s.includes('has a question') || s.includes('has questions')) {
      return text.replace(/\bhas a questions?\b:?/i, '提出了疑问：').replace(/\bhas questions?\b:?/i, '提出了疑问：');
    }
    if (/^Requesting your permission:?\s*/i.test(s)) {
      return text.replace(/^Requesting your permission:?\s*/i, '请求权限：');
    }
    if (s === 'Action requires your attention') {
      return '需要确认';
    }
    if (s.includes('Click to respond')) {
      return text.replace(/\bClick to respond\b/gi, '点击回复');
    }
    if (s === 'The agent is waiting for your input.') {
      return 'Agent 等待输入';
    }

    return text;
  }

  try {
    const wrapNotificationOpts = (options) => {
      if (options && typeof options === "object") {
        const copy = Object.assign({}, options);
        if (typeof copy.title === "string") {
          copy.title = translateNotificationTextInMain(copy.title);
        }
        if (typeof copy.body === "string") {
          copy.body = translateNotificationTextInMain(copy.body);
        }
        return copy;
      }
      return options;
    };

    if (electron.ipcMain) {
      const origHandle = electron.ipcMain.handle.bind(electron.ipcMain);
      electron.ipcMain.handle = function (channel, listener) {
        if (channel === "notification:send" && typeof listener === "function") {
          const wrapped = async (event, options) => {
            return listener(event, wrapNotificationOpts(options));
          };
          return origHandle(channel, wrapped);
        }
        return origHandle(channel, listener);
      };
    }

    if (electron.Notification) {
      const OrigNotif = electron.Notification;
      class AgyMainNotification extends OrigNotif {
        constructor(options) {
          super(wrapNotificationOpts(options));
        }
      }
      try {
        electron.Notification = AgyMainNotification;
      } catch (_) {}
    }
  } catch (_) {}

  // 注册主进程翻译 API 桥接
  if (electron.ipcMain && !electron.ipcMain.__agyTitleApiBridgeRegistered) {
    electron.ipcMain.__agyTitleApiBridgeRegistered = true;
    const callTimes = [];
    electron.ipcMain.handle('agy-translate-title', async (event, text) => {
      if (!isPluginEnabled() || !isTitleTranslateConfigEnabled()) return text;
      const senderUrl = event?.senderFrame?.url || '';
      const isInternal =
        senderUrl.startsWith('file://') ||
        senderUrl.startsWith('vscode-file://') ||
        senderUrl.startsWith('vscode-webview://');
      if (!isInternal) return text;
      if (typeof text !== 'string' || !text.trim() || text.length > 500) return text;
      const now = Date.now();
      while (callTimes.length > 0 && now - callTimes[0] > 10000) callTimes.shift();
      if (callTimes.length >= 30) return text;
      callTimes.push(now);
      try {
        const translatorPath = path.join(pluginScriptsDir, 'api_translator.js');
        if (fs.existsSync(translatorPath)) {
          const { translateWithApi } = require(translatorPath);
          return await translateWithApi(text);
        }
      } catch (_) {}
      return text;
    });
  }

  let cachedScript = '';
  let lastMtime = 0;
  let updateActionInFlight = false;

  function loadPluginUpdater() {
    return loadPluginUpdaterFromDirs([pluginScriptsDir, __dirname]);
  }

  function sendUpdateEventToWebContents(wc, payload) {
    if (!wc || wc.isDestroyed()) return;
    wc.executeJavaScript(
      `try{window.__AGY_I18N__&&window.__AGY_I18N__.handleUpdateEvent&&window.__AGY_I18N__.handleUpdateEvent(${JSON.stringify(payload)});}catch(_){}`,
      true
    ).catch(() => {});
  }

  function getRuntimeScript() {
    const candidates = [
      path.join(pluginScriptsDir, 'zh_cn_runtime.js'),
      path.join(__dirname, 'zh_cn_runtime.js')
    ];
    let script = '';
    for (const p of candidates) {
      try {
        if (fs.existsSync(p)) {
          const stat = fs.statSync(p);
          if (cachedScript && stat.mtimeMs === lastMtime) {
            script = cachedScript;
            break;
          }
          cachedScript = fs.readFileSync(p, 'utf8');
          lastMtime = stat.mtimeMs;
          script = cachedScript;
          break;
        }
      } catch (_) {}
    }
    if (!script) return cachedScript;
    return script;
  }

  getRuntimeScript();

  // 仅当检测到 pending 目录存在已下载的更新安装包、即将执行退出更新时，才派生一次性 60 秒短生命周期修补任务，平时零后台进程
  let postUpdateScheduled = false;
  function resolveSystemNodeExe() {
    const candidates = [
      path.join(process.env.ProgramFiles || 'C:\\Program Files', 'nodejs', 'node.exe'),
      path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'nodejs', 'node.exe')
    ];
    const pathDirs = String(process.env.PATH || '').split(path.delimiter);
    for (const dir of pathDirs) {
      if (dir) candidates.push(path.join(dir.trim(), process.platform === 'win32' ? 'node.exe' : 'node'));
    }
    for (const p of candidates) {
      try {
        if (p && fs.existsSync(p)) return p;
      } catch (_) {}
    }
    return null;
  }

  function scheduleOneShotPostUpdatePatchIfPending() {
    if (postUpdateScheduled || process.platform !== 'win32') return;
    try {
      const pendingDir = path.join(
        process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'),
        'antigravity-updater',
        'pending'
      );
      if (!fs.existsSync(pendingDir)) return;
      const files = fs.readdirSync(pendingDir);
      const hasUpdatePayload = files.some((f) => f.endsWith('.exe') || f === 'update-info.json');
      if (!hasUpdatePayload) return;

      const installScript = path.join(pluginScriptsDir, 'install_boot_hook.js');
      const injectScript = path.join(pluginScriptsDir, 'inject_live.js');
      if (!fs.existsSync(installScript)) return;

      const sysNode = resolveSystemNodeExe();
      if (!sysNode) return;

      postUpdateScheduled = true;
      const oneShotCode = `
        const fs = require('fs');
        const { asarPath, isAsarPatched, install } = require(${JSON.stringify(installScript)});
        const { injectLive } = require(${JSON.stringify(injectScript)});
        let ticks = 0;
        let busy = false;
        const timer = setInterval(async () => {
          if (busy) return;
          ticks++;
          if (ticks > 120) {
            clearInterval(timer);
            process.exit(0);
          }
          try {
            if (fs.existsSync(asarPath) && fs.statSync(asarPath).size > 1000000 && !isAsarPatched(asarPath)) {
              busy = true;
              install(false);
              if (isAsarPatched(asarPath)) {
                clearInterval(timer);
                try { await injectLive('apply', 25, 450); } catch (_) {}
                process.exit(0);
              }
              busy = false;
            }
          } catch (_) {
            busy = false;
          }
        }, 600);
      `;

      const child = spawn(sysNode, ['-e', oneShotCode], {
        cwd: os.tmpdir(),
        detached: true,
        stdio: 'ignore',
        windowsHide: true
      });
      child.unref();
    } catch (_) {}
  }


  function injectIntoWebContents(wc) {
    if (!wc || wc.isDestroyed()) return;
    if (wc.__agyZhCnInjected) return;
    wc.__agyZhCnInjected = true;
    try {
      const type = typeof wc.getType === 'function' ? wc.getType() : 'window';
      if (type !== 'window') return;
    } catch (_) {}
    try {
      const defaultSession = electron.session ? electron.session.defaultSession : null;
      if (defaultSession && wc.session && wc.session !== defaultSession) return;
    } catch (_) {}

    const getBootstrapPrefix = (options = {}) => {
      const langLiteral = JSON.stringify(getLanguageConfig());
      const subframeFlag = options && options.isSidecarSubframe ? 'window.__AGY_SIDECAR_SUBFRAME__=true;' : '';
      let cacheAssign = '';
      try {
        const cachePath = path.join(os.homedir(), '.gemini', 'antigravity', 'title_api_cache.json');
        if (fs.existsSync(cachePath)) {
          const cache = fs.readFileSync(cachePath, 'utf8');
          const safeJson = JSON.stringify(JSON.parse(cache));
          cacheAssign = `window.__AGY_TITLE_CACHE__=Object.assign(window.__AGY_TITLE_CACHE__||{},${safeJson});`;
        }
      } catch (_) {}
      return `try{window.__AGY_MAIN_BOOT_HOOK_ACTIVE__=true;window.__AGY_INITIAL_LANG__=${langLiteral};${subframeFlag}${cacheAssign}}catch(_){}\n`;
    };

    const isAllowedPageUrl = (rawUrl) => {
      if (!rawUrl || rawUrl === 'about:blank' || rawUrl.startsWith('data:') || rawUrl.startsWith('devtools://')) {
        return false;
      }
      try {
        const u = new URL(rawUrl);
        const proto = u.protocol.toLowerCase();
        if (proto === 'file:' || proto === 'vscode-file:' || proto === 'vscode-webview:' || proto === 'plugin:') {
          return true;
        }
        if (proto === 'http:' || proto === 'https:') {
          const host = u.hostname.toLowerCase();
          return host === '127.0.0.1' || host === 'localhost' || host === '[::1]' || host === '::1' || host.endsWith('.localhost');
        }
        return false;
      } catch (_) {
        return false;
      }
    };

    let hasInjectedMainDoc = false;

    const runInjectImmediate = () => {
      if (wc.isDestroyed() || !isPluginEnabled()) return;
      const url = wc.getURL ? wc.getURL() : '';
      if (!isAllowedPageUrl(url)) return;
      const code = getRuntimeScript();
      if (!code) return;
      wc.executeJavaScript(getBootstrapPrefix() + code, true)
        .then(() => {
          hasInjectedMainDoc = true;
        })
        .catch(() => {});
    };

    const ensureInjectIfMissing = () => {
      if (wc.isDestroyed() || !isPluginEnabled()) return;
      const url = wc.getURL ? wc.getURL() : '';
      if (!isAllowedPageUrl(url)) return;
      wc.executeJavaScript('Boolean(window.__AGY_I18N__)', true)
        .then((hasI18n) => {
          if (hasI18n) {
            hasInjectedMainDoc = true;
          } else if (!wc.isDestroyed() && isPluginEnabled()) {
            runInjectImmediate();
          }
        })
        .catch(() => {});
    };

    const resolveSubframe = (event, frameProcessId, frameRoutingId) => {
      if (event && event.frame) return event.frame;
      if (typeof frameProcessId === 'number' && typeof frameRoutingId === 'number' && electron.webFrameMain && typeof electron.webFrameMain.fromId === 'function') {
        return electron.webFrameMain.fromId(frameProcessId, frameRoutingId) || null;
      }
      return null;
    };

    const syncLanguageToFrame = (frame, lang) => {
      if (!frame || (frame.isDestroyed && frame.isDestroyed())) return;
      Promise.resolve(
        frame.executeJavaScript(
          `try{window.__AGY_I18N__&&window.__AGY_I18N__.setLanguage&&window.__AGY_I18N__.setLanguage(${JSON.stringify(lang)},{silent:true});}catch(_){}`
        )
      ).catch(() => {});
    };

    const unwrapSidecarFrameUrl = (rawUrl) => {
      if (!rawUrl || typeof rawUrl !== 'string') return null;
      const trimmed = rawUrl.trim();
      const target = trimmed.toLowerCase().startsWith('blob:') ? trimmed.slice(5) : trimmed;
      try {
        return new URL(target);
      } catch (_) {
        return null;
      }
    };

    const isAllowedSidecarSubframeUrl = (rawUrl) => {
      const u = unwrapSidecarFrameUrl(rawUrl);
      if (!u) return false;
      const proto = u.protocol.toLowerCase();
      if (proto === 'plugin:') {
        return !u.hostname.toLowerCase().startsWith('antigravity-pulse--');
      }
      if (proto === 'http:' || proto === 'https:') {
        const host = u.hostname.toLowerCase();
        return (
          host === '127.0.0.1' ||
          host === 'localhost' ||
          host === '[::1]' ||
          host === '::1' ||
          host.endsWith('.localhost') ||
          host.endsWith('.scf.usercontent.goog')
        );
      }
      return false;
    };

    const injectSidecarSubframe = (frame) => {
      try {
        if (!isPluginEnabled() || !frame || (frame.isDestroyed && frame.isDestroyed()) || wc.isDestroyed()) return;
        const mainFrame = wc.mainFrame;
        if (!mainFrame || frame === mainFrame) return;
        const frameUrl = String(frame.url || '');
        if (!isAllowedSidecarSubframeUrl(frameUrl)) return;
        const unwrapped = unwrapSidecarFrameUrl(frameUrl);
        if (!unwrapped) return;
        const code = getRuntimeScript();
        if (!code) return;
        Promise.resolve(frame.executeJavaScript('Boolean(window.__AGY_I18N__)'))
          .then((hasI18n) => {
            if ((frame.isDestroyed && frame.isDestroyed()) || wc.isDestroyed()) return;
            if (hasI18n) {
              syncLanguageToFrame(frame, getLanguageConfig());
              return;
            }
            if (unwrapped.protocol.toLowerCase() === 'plugin:') {
              return frame.executeJavaScript(getBootstrapPrefix({ isSidecarSubframe: true }) + code);
            }
            const checkExpr = '(function(u){try{var t=new URL(u),els=document.querySelectorAll(\'iframe[data-testid="sidecar-iframe"]\');for(var i=0;i<els.length;i++){var raw=els[i].getAttribute(\'src\')||els[i].src||\'\';if(!raw)continue;if(raw.toLowerCase().indexOf(\'blob:\')===0)raw=raw.slice(5);var s=new URL(raw,location.href);if(s.protocol===t.protocol&&s.host===t.host)return true;}}catch(_){}return false;})(' + JSON.stringify(unwrapped.href) + ')';
            return Promise.resolve(mainFrame.executeJavaScript(checkExpr))
              .then((isSidecar) => {
                if (!isSidecar || (frame.isDestroyed && frame.isDestroyed()) || wc.isDestroyed()) return;
                return frame.executeJavaScript(getBootstrapPrefix({ isSidecarSubframe: true }) + code);
              });
          })
          .catch(() => {});
      } catch (_) {}
    };

    const broadcastLanguageAcrossWindows = (lang) => {
      const langLiteral = JSON.stringify(lang);
      const syncExpr = `try{window.__AGY_I18N__&&window.__AGY_I18N__.setLanguage&&window.__AGY_I18N__.setLanguage(${langLiteral},{silent:true});}catch(_){}`;
      const defaultSession = electron.session ? electron.session.defaultSession : null;
      const syncSubframes = (targetWc) => {
        try {
          const mf = targetWc && targetWc.mainFrame;
          const allFrames = mf && (Array.isArray(mf.framesInSubtree) ? mf.framesInSubtree : mf.frames);
          if (!mf || !Array.isArray(allFrames)) return;
          for (const sub of allFrames) {
            if (sub && sub !== mf) {
              syncLanguageToFrame(sub, lang);
            }
          }
        } catch (_) {}
      };
      syncSubframes(wc);
      if (electron.BrowserWindow && typeof electron.BrowserWindow.getAllWindows === 'function') {
        for (const win of electron.BrowserWindow.getAllWindows()) {
          const targetWc = win && !win.isDestroyed() ? win.webContents : null;
          if (!targetWc || targetWc.isDestroyed()) continue;
          if (defaultSession && targetWc.session && targetWc.session !== defaultSession) continue;
          if (targetWc !== wc) {
            targetWc.executeJavaScript(syncExpr, true).catch(() => {});
            syncSubframes(targetWc);
          }
        }
      }
    };

    wc.on('console-message', (event, _level, legacyMessage) => {
      const message =
        typeof legacyMessage === 'string'
          ? legacyMessage
          : event && typeof event.message === 'string'
            ? event.message
            : '';
      if (typeof message === 'string' && message.startsWith('__AGY_CONFIG_SYNC__:')) {
        try {
          const data = JSON.parse(message.slice('__AGY_CONFIG_SYNC__:'.length));
          if (typeof data.language === 'string') {
            saveLanguageConfig(data.language);
            broadcastLanguageAcrossWindows(getLanguageConfig());
          }
          if (typeof data.enableRemoteTitleTranslation !== 'undefined') {
            const nextEnabled = Boolean(data.enableRemoteTitleTranslation);
            saveTitleTranslateConfig(nextEnabled);
            if (electron.BrowserWindow && typeof electron.BrowserWindow.getAllWindows === 'function') {
              const defaultSession = electron.session ? electron.session.defaultSession : null;
              for (const win of electron.BrowserWindow.getAllWindows()) {
                const targetWc = win && !win.isDestroyed() ? win.webContents : null;
                if (!targetWc || targetWc.isDestroyed() || targetWc === wc) continue;
                if (defaultSession && targetWc.session && targetWc.session !== defaultSession) continue;
                targetWc.executeJavaScript(`try{window.__AGY_I18N__&&window.__AGY_I18N__.syncConfigFromMain&&window.__AGY_I18N__.syncConfigFromMain(${nextEnabled});}catch(_){}`, true).catch(() => {});
              }
            }
            if (nextEnabled) {
              try {
                const syncScript = path.join(pluginScriptsDir, 'sync_historical_titles.js');
                const { syncHistoricalTitles } = require(syncScript);
                const { getCacheMap } = require(path.join(pluginScriptsDir, 'api_translator.js'));
                Promise.resolve(syncHistoricalTitles()).then(() => {
                  const cacheJson = JSON.stringify(getCacheMap() || {});
                  if (electron.BrowserWindow && typeof electron.BrowserWindow.getAllWindows === 'function') {
                    const defaultSession = electron.session ? electron.session.defaultSession : null;
                    for (const win of electron.BrowserWindow.getAllWindows()) {
                      const targetWc = win && !win.isDestroyed() ? win.webContents : null;
                      if (!targetWc || targetWc.isDestroyed()) continue;
                      if (defaultSession && targetWc.session && targetWc.session !== defaultSession) continue;
                      targetWc.executeJavaScript(`try{window.__AGY_I18N__&&window.__AGY_I18N__.updateTitleCache&&window.__AGY_I18N__.updateTitleCache(${cacheJson});}catch(_){}`, true).catch(() => {});
                    }
                  }
                }).catch(() => {});
              } catch (_) {}
            }
          }
        } catch (_) {}
      }
      if (typeof message === 'string' && message.startsWith('__AGY_TITLE_CACHE_PUT__:')) {
        (async () => {
          try {
            const data = JSON.parse(message.slice('__AGY_TITLE_CACHE_PUT__:'.length));
            const orig = data && typeof data.original === 'string' ? data.original.trim() : '';
            let trans = data && typeof data.translated === 'string' ? data.translated.trim() : '';
            if (orig && trans) {
              const root = path.join(os.homedir(), '.gemini', 'antigravity');
              try {
                const { resolveSkillOverrideForTitle } = require(path.join(pluginScriptsDir, 'sync_historical_titles.js'));
                const override = await resolveSkillOverrideForTitle(root, orig);
                if (override && override !== trans) {
                  trans = override;
                  if (!wc.isDestroyed()) {
                    wc.executeJavaScript(`try{window.__AGY_I18N__&&window.__AGY_I18N__.updateTitleCache&&window.__AGY_I18N__.updateTitleCache(${JSON.stringify({ [orig]: trans })});}catch(_){}`, true).catch(() => {});
                  }
                }
              } catch (_) {}
              try {
                const { setCachedTranslation } = require(path.join(pluginScriptsDir, 'api_translator.js'));
                setCachedTranslation(orig, trans);
              } catch (_) {}
            }
          } catch (_) {}
        })();
      }
      if (typeof message === 'string' && message.startsWith('__AGY_UPDATE_ACTION__:')) {
        (async () => {
          let reqData = {};
          try {
            reqData = JSON.parse(message.slice('__AGY_UPDATE_ACTION__:'.length)) || {};
          } catch (_) {
            return;
          }
          const action = reqData.action;
          const requestId = reqData.requestId || '';
          if (action === 'restart') {
            try {
              electron.app.relaunch();
              electron.app.quit();
            } catch (_) {}
            return;
          }
          if (updateActionInFlight) {
            sendUpdateEventToWebContents(wc, {
              type: action === 'update' ? 'updated' : 'check',
              requestId,
              ok: false,
              error: '已有更新任务正在进行中'
            });
            return;
          }
          const updater = loadPluginUpdater();
          if (!updater) {
            sendUpdateEventToWebContents(wc, {
              type: action === 'update' ? 'updated' : 'check',
              requestId,
              ok: false,
              error: '未找到更新模块 plugin_updater.js'
            });
            return;
          }
          updateActionInFlight = true;
          try {
            if (action === 'check') {
              const res = await updater.checkForUpdates();
              sendUpdateEventToWebContents(wc, Object.assign({ type: 'check', requestId }, res));
            } else if (action === 'update') {
              const res = await updater.performUpdate();
              if (res && res.ok) {
                cachedScript = '';
                lastMtime = 0;
                const newCode = getRuntimeScript();
                const allWindows = electron.BrowserWindow ? electron.BrowserWindow.getAllWindows() : [];
                const defaultSession = electron.session ? electron.session.defaultSession : null;
                for (const win of allWindows) {
                  if (win && win.webContents && !win.webContents.isDestroyed()) {
                    const targetWc = win.webContents;
                    if (defaultSession && targetWc.session && targetWc.session !== defaultSession) continue;
                    const targetUrl = targetWc.getURL ? targetWc.getURL() : '';
                    if (isAllowedPageUrl(targetUrl) && newCode) {
                      await targetWc.executeJavaScript(getBootstrapPrefix() + newCode, true).catch(() => {});
                    }
                  }
                }
              }
              sendUpdateEventToWebContents(wc, Object.assign({ type: 'updated', requestId }, res));
            }
          } catch (err) {
            sendUpdateEventToWebContents(wc, {
              type: action === 'update' ? 'updated' : 'check',
              requestId,
              ok: false,
              error: err && err.message ? err.message : '操作失败'
            });
          } finally {
            updateActionInFlight = false;
          }
        })();
      }
    });

    const syncInitialConfig = () => {
      if (wc.isDestroyed() || !isPluginEnabled()) return;
      const enabled = isTitleTranslateConfigEnabled();
      wc.executeJavaScript(
        `try{window.__AGY_I18N__&&window.__AGY_I18N__.syncConfigFromMain(${enabled});}catch(_){}`,
        true
      ).catch(() => {});
    };

    const scanSidecarSubframes = () => {
      try {
        if (!isPluginEnabled() || wc.isDestroyed()) return;
        const mf = wc.mainFrame;
        const allFrames = mf && (Array.isArray(mf.framesInSubtree) ? mf.framesInSubtree : mf.frames);
        if (!mf || !Array.isArray(allFrames)) return;
        for (const sub of allFrames) {
          if (sub && sub !== mf) {
            injectSidecarSubframe(sub);
          }
        }
      } catch (_) {}
    };

    const subframeScanTimers = [];
    const clearSubframeScanTimers = () => {
      while (subframeScanTimers.length > 0) {
        clearTimeout(subframeScanTimers.pop());
      }
    };
    const scheduleSubframeScan = () => {
      clearSubframeScanTimers();
      // shim.html 常在加载后异步跳转为 blob:，延迟补扫可兜住导航竞态
      for (const delay of [200, 800]) {
        const timer = setTimeout(() => {
          if (!wc.isDestroyed()) scanSidecarSubframes();
        }, delay);
        if (typeof timer.unref === 'function') timer.unref();
        subframeScanTimers.push(timer);
      }
    };

    wc.on('destroyed', clearSubframeScanTimers);
    wc.on('did-start-navigation', (_event, _url, isInPlace, isMainFrame) => {
      if (!isInPlace && isMainFrame) {
        hasInjectedMainDoc = false;
      }
    });
    wc.on('dom-ready', () => {
      runInjectImmediate();
      syncInitialConfig();
    });
    wc.on('did-finish-load', () => {
      ensureInjectIfMissing();
      syncInitialConfig();
      scanSidecarSubframes();
    });
    wc.on('did-navigate-in-page', () => {
      if (hasInjectedMainDoc) return;
      ensureInjectIfMissing();
      syncInitialConfig();
    });
    wc.on('did-frame-navigate', (event, _url, _code, _status, isMainFrame, frameProcessId, frameRoutingId) => {
      if (isMainFrame) return;
      injectSidecarSubframe(resolveSubframe(event, frameProcessId, frameRoutingId));
      scheduleSubframeScan();
    });
    wc.on('did-frame-finish-load', (event, isMainFrame, frameProcessId, frameRoutingId) => {
      if (isMainFrame) return;
      injectSidecarSubframe(resolveSubframe(event, frameProcessId, frameRoutingId));
      scheduleSubframeScan();
    });
  }

  let lastWatchedPluginEnabled = isPluginEnabled();

  function syncPluginStateAcrossWindows(nextEnabled) {
    if (!electron.BrowserWindow || typeof electron.BrowserWindow.getAllWindows !== 'function') return;
    const defaultSession = electron.session ? electron.session.defaultSession : null;
    for (const win of electron.BrowserWindow.getAllWindows()) {
      const targetWc = win && !win.isDestroyed() ? win.webContents : null;
      if (!targetWc || targetWc.isDestroyed()) continue;
      if (defaultSession && targetWc.session && targetWc.session !== defaultSession) continue;
      if (!nextEnabled) {
        const teardownExpr = 'try{window.__AGY_I18N__&&window.__AGY_I18N__.teardown&&window.__AGY_I18N__.teardown();}catch(_){}';
        targetWc.executeJavaScript(teardownExpr, true).catch(() => {});
        try {
          const mf = targetWc.mainFrame;
          const allFrames = mf && (Array.isArray(mf.framesInSubtree) ? mf.framesInSubtree : mf.frames);
          if (mf && Array.isArray(allFrames)) {
            for (const sub of allFrames) {
              if (sub && sub !== mf && !(sub.isDestroyed && sub.isDestroyed())) {
                Promise.resolve(sub.executeJavaScript(teardownExpr)).catch(() => {});
              }
            }
          }
        } catch (_) {}
      } else {
        targetWc.__agyZhCnInjected = false;
        injectIntoWebContents(targetWc);
        const code = getRuntimeScript();
        if (code) {
          const langLiteral = JSON.stringify(getLanguageConfig());
          const prefix = `try{window.__AGY_MAIN_BOOT_HOOK_ACTIVE__=true;window.__AGY_INITIAL_LANG__=${langLiteral};}catch(_){}\n`;
          targetWc.executeJavaScript(prefix + code, true).catch(() => {});
        }
      }
    }
  }

  let pluginConfigWatched = false;
  function startPluginConfigWatch() {
    if (pluginConfigWatched) return;
    pluginConfigWatched = true;
    try {
      fs.watchFile(pluginConfigPath, { persistent: false, interval: 1500 }, () => {
        cachedPluginConfigMtime = -1;
        const nextEnabled = isPluginEnabled();
        if (nextEnabled !== lastWatchedPluginEnabled) {
          lastWatchedPluginEnabled = nextEnabled;
          syncPluginStateAcrossWindows(nextEnabled);
        }
      });
    } catch (_) {}
  }

  function stopPluginConfigWatch() {
    if (!pluginConfigWatched) return;
    pluginConfigWatched = false;
    try {
      fs.unwatchFile(pluginConfigPath);
    } catch (_) {}
  }

  if (electron.app) {
    startPluginConfigWatch();
    electron.app.on('web-contents-created', (_event, contents) => {
      injectIntoWebContents(contents);
    });
    electron.app.on('before-quit', () => {
      stopPluginConfigWatch();
      scheduleOneShotPostUpdatePatchIfPending();
    });
    electron.app.on('will-quit', () => {
      stopPluginConfigWatch();
      scheduleOneShotPostUpdatePatchIfPending();
    });
    electron.app.on('browser-window-created', (_event, win) => {
      if (win && win.webContents) {
        injectIntoWebContents(win.webContents);
      }
    });
    
  }
}
