const fs = require('fs');
const path = require('path');
const http = require('http');
const {
  resolveDevToolsPortFile,
  readConfiguredLanguage,
  isTitleTranslateConfigEnabled,
  readTitleCacheJson,
  buildTitleCachePrefix
} = require('./shared_utils');

const runtimeScriptPath = path.join(__dirname, 'zh_cn_runtime.js');
const devToolsPortFile = resolveDevToolsPortFile();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function httpGetJson(port, urlPath) {
  return new Promise((resolve, reject) => {
    const req = http.get({ host: '127.0.0.1', port, path: urlPath, timeout: 2500, agent: false }, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('HTTP timeout'));
    });
  });
}

function evalInTarget(wsUrl, expression) {
  return new Promise((resolve, reject) => {
    if (typeof WebSocket === 'undefined') {
      return reject(
        new Error('当前 Node.js 环境未提供全局 WebSocket，实时注入需要 Node.js >= 22 或启动参数带 --experimental-websocket')
      );
    }
    const ws = new WebSocket(wsUrl);
    const timer = setTimeout(() => {
      try { ws.close(); } catch (_) {}
      reject(new Error('WebSocket CDP timeout'));
    }, 4500);

    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          id: 1,
          method: 'Runtime.evaluate',
          params: {
            expression,
            returnByValue: true,
            awaitPromise: false
          }
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(String(event.data));
        if (data && data.id === 1) {
          clearTimeout(timer);
          try { ws.close(); } catch (_) {}
          resolve(data);
        }
      } catch (e) {
        clearTimeout(timer);
        try { ws.close(); } catch (_) {}
        reject(e);
      }
    };

    ws.onerror = (err) => {
      clearTimeout(timer);
      reject(err);
    };
  });
}

async function resolveActiveTargetList() {
  const candidates = [];
  const pushPort = (p) => {
    const n = parseInt(p, 10);
    if (Number.isInteger(n) && n > 0 && !candidates.includes(n)) {
      candidates.push(n);
    }
  };

  if (process.env.AGY_CDP_PORT) {
    pushPort(process.env.AGY_CDP_PORT);
  }
  if (fs.existsSync(devToolsPortFile)) {
    try {
      const lines = fs.readFileSync(devToolsPortFile, 'utf8').trim().split(/\r?\n/);
      pushPort(lines[0]);
    } catch (_) {}
  }
  pushPort(9222);

  for (const port of candidates) {
    try {
      const targets = await httpGetJson(port, '/json/list');
      if (Array.isArray(targets)) {
        return { port, targets };
      }
    } catch (_) {}
  }

  throw new Error(
    'DevToolsActivePort not found（Antigravity 2.33.0+ 默认关闭 CDP 调试端口；主进程 Boot Hook 已安装时重启应用即可原生生效，如需热重载请使用 --remote-debugging-port=9222 启动）'
  );
}

function isCandidateTargetUrl(rawUrl, targetType) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  if (rawUrl === 'about:blank' || rawUrl.startsWith('data:') || rawUrl.startsWith('devtools://')) {
    return false;
  }
  try {
    const u = new URL(rawUrl);
    const proto = u.protocol.toLowerCase();
    if (targetType === 'iframe') {
      if (proto === 'plugin:') {
        return !u.hostname.toLowerCase().startsWith('antigravity-pulse--');
      }
      if (proto === 'blob:') {
        const inner = new URL(rawUrl.slice(5));
        return inner.protocol.toLowerCase() === 'https:' && inner.hostname.toLowerCase().endsWith('.scf.usercontent.goog');
      }
      if (proto === 'https:') {
        return u.hostname.toLowerCase().endsWith('.scf.usercontent.goog') && u.pathname.startsWith('/antigravity-sidecar/');
      }
      return false;
    }
    if (targetType !== 'page') return false;
    if (proto === 'vscode-file:' || proto === 'vscode-webview:' || proto === 'plugin:' || proto === 'file:') {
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
}

const PREFLIGHT_EXPR = `(function(){try{var loc=globalThis.location,p=String(loc&&loc.protocol||"").toLowerCase(),isPlugin=p==="plugin:",isVscode=p==="vscode-file:"||p==="vscode-webview:",isSidecar=false;if(p==="blob:"){try{var iu=new URL(String(loc.href||"").slice(5));isSidecar=iu.protocol.toLowerCase()==="https:"&&iu.hostname.toLowerCase().endsWith(".scf.usercontent.goog");}catch(_){}}else if(p==="https:"){isSidecar=String(loc.hostname||"").toLowerCase().endsWith(".scf.usercontent.goog");}var isTop=true;try{isTop=window.self===window.top;}catch(_){isTop=false;}var isHub=isPlugin||isSidecar||isVscode||(isTop&&Boolean(window.electronNative||window.nativeStorage||(typeof document!=="undefined"&&document.querySelector('link[href*="jetbox.css"], .agy-shell, [data-testid="sidebar-split"], [data-testid="settings-button"]'))));var i18n=window.__AGY_I18N__;return {isHub:isHub,isPlugin:isPlugin||isSidecar,isSidecar:isSidecar,loaded:Boolean(i18n),lang:i18n&&i18n.getLanguage?i18n.getLanguage():null};}catch(_){return {isHub:false,isPlugin:false,isSidecar:false,loaded:false,lang:null};}})()`;

async function injectOnce(action = 'apply') {
  const { targets } = await resolveActiveTargetList();

  let titleCacheLoaded = false;
  let titleCacheJson = '';
  let titleCacheCode = '';
  const getTitleCache = () => {
    if (!titleCacheLoaded) {
      titleCacheLoaded = true;
      titleCacheJson = readTitleCacheJson();
      titleCacheCode = buildTitleCachePrefix();
    }
    return { titleCacheJson, titleCacheCode };
  };

  const titleTransEnabled = isTitleTranslateConfigEnabled();
  const configuredLang = readConfiguredLanguage();
  const pages = targets.filter(
    (t) => t.webSocketDebuggerUrl && isCandidateTargetUrl(t.url, t.type)
  );

  if (pages.length === 0) {
    throw new Error('No active renderer page targets ready');
  }

  let runtimeCodeCache = null;
  const getFullRuntimeCode = (deferInitApply, initLang, isSidecar) => {
    if (runtimeCodeCache === null) {
      runtimeCodeCache = fs.readFileSync(runtimeScriptPath, 'utf8');
    }
    const { titleCacheCode: cacheCode } = getTitleCache();
    const flags =
      `try{window.__AGY_INITIAL_LANG__=${JSON.stringify(initLang)};` +
      (isSidecar ? 'window.__AGY_SIDECAR_SUBFRAME__=true;' : '') +
      (deferInitApply ? 'window.__AGY_DEFER_INIT_APPLY__=true;' : '') +
      `window.localStorage.setItem("__agy_enable_remote_title_trans__",${JSON.stringify(titleTransEnabled ? '1' : '0')});}catch(_){}\n`;
    return flags + cacheCode + runtimeCodeCache;
  };

  const results = [];
  let eligibleCount = 0;

  for (const page of pages) {
    try {
      const preRes = await evalInTarget(page.webSocketDebuggerUrl, PREFLIGHT_EXPR);
      const preflight = preRes && preRes.result && preRes.result.result ? preRes.result.result.value : null;
      if (!preflight || !preflight.isHub) {
        continue;
      }
      eligibleCount++;

      let expr = '';
      if (action === 'ensure') {
        if (preflight.loaded) {
          if (preflight.isPlugin && preflight.lang !== configuredLang) {
            expr = `window.__AGY_I18N__ && (window.__AGY_I18N__.setLanguage(${JSON.stringify(configuredLang)}, { silent: true }), window.__AGY_I18N__.getStats());`;
          } else {
            expr = `window.__AGY_I18N__ && window.__AGY_I18N__.getStats();`;
          }
        } else {
          expr = getFullRuntimeCode(false, configuredLang, preflight.isSidecar) + `\n;window.__AGY_I18N__ && window.__AGY_I18N__.getStats();`;
        }
      } else if (action === 'sync-titles') {
        if (!preflight.loaded) {
          continue;
        }
        const { titleCacheJson: cacheJson } = getTitleCache();
        if (cacheJson && !preflight.isPlugin) {
          expr = `window.__AGY_I18N__ && (window.__AGY_I18N__.updateTitleCache(${cacheJson}), window.__AGY_I18N__.getStats());`;
        } else {
          expr = `window.__AGY_I18N__ && window.__AGY_I18N__.getStats();`;
        }
      } else {
        const initLang = action === 'en' ? 'en-US' : action === 'zh' ? 'zh-CN' : configuredLang;
        const runtimeCode = getFullRuntimeCode(true, initLang, preflight.isSidecar);
        const syncCfgExpr = `window.__AGY_I18N__&&window.__AGY_I18N__.syncConfigFromMain(${titleTransEnabled}),`;
        const silentArg = preflight.isPlugin ? ', { silent: true }' : '';
        if (action === 'toggle') {
          expr = runtimeCode + `\n;window.__AGY_I18N__ && (${syncCfgExpr} window.__AGY_I18N__.toggle(), window.__AGY_I18N__.getStats());`;
        } else if (action === 'en') {
          expr = runtimeCode + `\n;window.__AGY_I18N__ && (${syncCfgExpr} window.__AGY_I18N__.setLanguage("en-US"${silentArg}), window.__AGY_I18N__.getStats());`;
        } else if (action === 'zh') {
          expr = runtimeCode + `\n;window.__AGY_I18N__ && (${syncCfgExpr} window.__AGY_I18N__.setLanguage("zh-CN"${silentArg}), window.__AGY_I18N__.getStats());`;
        } else {
          expr = runtimeCode + `\n;window.__AGY_I18N__ && (${syncCfgExpr} window.__AGY_I18N__.apply(), window.__AGY_I18N__.getStats());`;
        }
      }

      const res = await evalInTarget(page.webSocketDebuggerUrl, expr);
      if (res && res.result && res.result.exceptionDetails) {
        console.error('Exception in target:', page.url, res.result.exceptionDetails.text);
      } else {
        const val = res && res.result && res.result.result ? res.result.result.value : null;
        results.push({ title: page.title || page.url, stats: val });
      }
    } catch (_) {}
  }

  if (action === 'sync-titles') {
    return results;
  }
  if (eligibleCount === 0) {
    throw new Error('No eligible Antigravity renderer targets ready');
  }
  if (results.length === 0) {
    throw new Error('All targets failed evaluation');
  }
  return results;
}

async function injectLive(action = 'apply', maxRetries = 8, delayMs = 450) {
  let lastErr = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const results = await injectOnce(action);
      return results;
    } catch (err) {
      lastErr = err;
      if (attempt < maxRetries) {
        await sleep(delayMs);
      }
    }
  }
  throw lastErr || new Error('Live injection failed');
}

module.exports = {
  injectOnce,
  injectLive,
  devToolsPortFile
};

if (require.main === module) {
  const action = process.argv[2] || 'apply';
  const maxRetries = process.argv.includes('--nowait') ? 0 : 8;
  injectLive(action, maxRetries, 450)
    .then((results) => {
      for (const r of results) {
        console.log('Injected into target:', r.title, JSON.stringify(r.stats));
      }
    })
    .catch((err) => {
      console.error('Live injection failed:', err.message || err);
      process.exit(1);
    });
}
