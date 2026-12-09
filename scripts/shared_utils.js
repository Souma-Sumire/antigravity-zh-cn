'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { URL } = require('url');
const { execSync } = require('child_process');

const PLUGIN_CONFIG_PATH = path.join(os.homedir(), '.gemini', 'config', 'config.json');
const TRANSLATION_CONFIG_PATH = path.join(os.homedir(), '.gemini', 'antigravity', 'translation_config.json');
const TITLE_CACHE_PATH = path.join(os.homedir(), '.gemini', 'antigravity', 'title_api_cache.json');
const COPY_IGNORE_NAMES = new Set(['.git', 'node_modules', '.workbuddy', '.vscode', '.idea', 'scratch']);

function readConfigJson(filePath = TRANSLATION_CONFIG_PATH) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8')) || {};
    }
  } catch (_) {}
  return {};
}

function saveConfigPatch(patch, filePath = TRANSLATION_CONFIG_PATH) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const current = readConfigJson(filePath);
    Object.assign(current, patch);
    fs.writeFileSync(filePath, JSON.stringify(current, null, 2), 'utf8');
  } catch (_) {}
}

function isPluginEnabled() {
  try {
    if (!fs.existsSync(PLUGIN_CONFIG_PATH)) return true;
    const cfg = readConfigJson(PLUGIN_CONFIG_PATH);
    const pluginCfg = cfg.plugins && cfg.plugins['zh-cn-ui'];
    return !(pluginCfg && pluginCfg.enabled === false);
  } catch (_) {
    return true;
  }
}

function readConfiguredLanguage() {
  return readConfigJson().language === 'en-US' ? 'en-US' : 'zh-CN';
}

function isTitleTranslateConfigEnabled() {
  if (process.env.AGY_DISABLE_REMOTE_TRANSLATE === '1' || process.env.AGY_OFFLINE === '1') {
    return false;
  }
  if (process.env.AGY_ENABLE_REMOTE_TITLE_TRANSLATION === '1') return true;
  return Boolean(readConfigJson().enableRemoteTitleTranslation);
}

function saveTitleTranslateConfig(enabled) {
  const normalized = Boolean(enabled);
  saveConfigPatch({ enableRemoteTitleTranslation: normalized });
  process.env.AGY_ENABLE_REMOTE_TITLE_TRANSLATION = normalized ? '1' : '0';
}

function readTitleCacheJson() {
  try {
    if (fs.existsSync(TITLE_CACHE_PATH)) {
      return JSON.stringify(JSON.parse(fs.readFileSync(TITLE_CACHE_PATH, 'utf8')));
    }
  } catch (_) {}
  return '';
}

function buildTitleCachePrefix() {
  const safeJson = readTitleCacheJson();
  return safeJson
    ? `try{window.__AGY_TITLE_CACHE__=Object.assign(window.__AGY_TITLE_CACHE__||{},${safeJson});}catch(_){}\n`
    : '';
}

function getProxyConfig(options = {}) {
  let rawProxy =
    process.env.HTTPS_PROXY ||
    process.env.https_proxy ||
    process.env.HTTP_PROXY ||
    process.env.http_proxy ||
    process.env.ALL_PROXY ||
    process.env.all_proxy;

  if (!rawProxy && options.includeWindowsRegistry && process.platform === 'win32') {
    try {
      const regOut = execSync(
        'reg query "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings"',
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 2000, windowsHide: true }
      );
      const enableMatch = regOut.match(/ProxyEnable\s+REG_DWORD\s+0x([0-9a-fA-F]+)/);
      const serverMatch = regOut.match(/ProxyServer\s+REG_SZ\s+([^\r\n]+)/);
      if ((!enableMatch || parseInt(enableMatch[1], 16) !== 0) && serverMatch && serverMatch[1]) {
        rawProxy = serverMatch[1].trim();
      }
    } catch (_) {}
  }

  if (!rawProxy) return null;
  try {
    const parsed = new URL(
      rawProxy.startsWith('http://') || rawProxy.startsWith('https://') || rawProxy.startsWith('socks5://')
        ? rawProxy
        : `http://${rawProxy}`
    );
    if (parsed.protocol === 'socks5:') return null;
    return {
      protocol: parsed.protocol,
      host: parsed.hostname || '127.0.0.1',
      port: parseInt(parsed.port, 10) || 7897
    };
  } catch (_) {
    return null;
  }
}

function resolveDevToolsPortFile() {
  if (process.env.AGY_DEVTOOLS_PORT_FILE) {
    return process.env.AGY_DEVTOOLS_PORT_FILE;
  }
  if (process.platform === 'win32') {
    const appData = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
    return path.join(appData, 'Antigravity', 'DevToolsActivePort');
  }
  if (process.platform === 'darwin') {
    return path.join(os.homedir(), 'Library', 'Application Support', 'Antigravity', 'DevToolsActivePort');
  }
  return path.join(os.homedir(), '.config', 'Antigravity', 'DevToolsActivePort');
}

function readDevToolsPort() {
  const portFile = resolveDevToolsPortFile();
  if (!fs.existsSync(portFile)) return null;
  try {
    const lines = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
    const port = parseInt(lines[0], 10);
    return Number.isInteger(port) && port > 0 ? port : null;
  } catch (_) {
    return null;
  }
}

function copyDirRecursive(src, dest) {
  if (path.resolve(src) === path.resolve(dest)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (COPY_IGNORE_NAMES.has(entry.name) || entry.name.endsWith('.tmp') || entry.name.endsWith('.log')) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function loadPluginUpdater(scriptsDirs) {
  const dirs = Array.isArray(scriptsDirs) ? scriptsDirs : [scriptsDirs];
  for (const dir of dirs) {
    const updaterPath = path.join(dir, 'plugin_updater.js');
    try {
      if (fs.existsSync(updaterPath)) {
        delete require.cache[require.resolve(updaterPath)];
        return require(updaterPath);
      }
    } catch (_) {}
  }
  return null;
}

module.exports = {
  PLUGIN_CONFIG_PATH,
  TRANSLATION_CONFIG_PATH,
  TITLE_CACHE_PATH,
  readConfigJson,
  saveConfigPatch,
  isPluginEnabled,
  readConfiguredLanguage,
  isTitleTranslateConfigEnabled,
  saveTitleTranslateConfig,
  readTitleCacheJson,
  buildTitleCachePrefix,
  getProxyConfig,
  resolveDevToolsPortFile,
  readDevToolsPort,
  copyDirRecursive,
  loadPluginUpdater
};
