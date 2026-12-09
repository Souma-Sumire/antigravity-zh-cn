'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const tls = require('tls');
const {
  TITLE_CACHE_PATH: CACHE_FILE,
  isTitleTranslateConfigEnabled: isRemoteTranslateEnabled,
  getProxyConfig
} = require('./shared_utils');

function isValidTranslationText(s) {
  if (!s || typeof s !== 'string') return false;
  if (s.includes('\uFFFD')) return false;
  if (/MYMEMORY|USAGELIMITS|FREE TRANSLATIONS|我的记忆警告|记忆警告/i.test(s)) return false;
  return true;
}

let memoryCache = {};
try {
  if (fs.existsSync(CACHE_FILE)) {
    const rawCache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    let dirty = false;
    if (rawCache && typeof rawCache === 'object') {
      for (const [k, v] of Object.entries(rawCache)) {
        if (isValidTranslationText(k) && isValidTranslationText(v) && !/[\u4e00-\u9fa5]/.test(k)) {
          memoryCache[k] = v;
        } else {
          dirty = true;
        }
      }
    }
    if (dirty) {
      try {
        fs.writeFileSync(CACHE_FILE, JSON.stringify(memoryCache, null, 2), 'utf8');
      } catch (_) {}
    }
  }
} catch (_) {
  memoryCache = {};
}

function saveCache() {
  try {
    const dir = path.dirname(CACHE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(CACHE_FILE, JSON.stringify(memoryCache, null, 2), 'utf8');
  } catch (_) {}
}

function formatPangu(text) {
  if (!text) return text;
  return text
    .replace(/([\u4e00-\u9fa5])([a-zA-Z0-9])/g, '$1 $2')
    .replace(/([a-zA-Z0-9])([\u4e00-\u9fa5])/g, '$1 $2')
    .trim();
}

function httpsRequestJson({ host, path: apiPath, method = 'GET', headers = {}, body = null, proxyConfig, label }) {
  return new Promise((resolve, reject) => {
    const handleResponse = (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        try {
          resolve({ json: JSON.parse(raw), raw });
        } catch (e) {
          reject(e);
        }
      });
    };

    const sendHttps = (extraOpts, timeoutMsg) => {
      const req = https.request(
        Object.assign({ host, path: apiPath, method, headers, timeout: 5000 }, extraOpts),
        handleResponse
      );
      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error(timeoutMsg));
      });
      if (body !== null) req.write(body);
      req.end();
    };

    if (proxyConfig && proxyConfig.host && proxyConfig.port) {
      const connectReq = http.request({
        host: proxyConfig.host,
        port: proxyConfig.port,
        method: 'CONNECT',
        path: `${host}:443`,
        timeout: 4000
      });
      connectReq.on('connect', (res, socket) => {
        if (res.statusCode !== 200) {
          return reject(new Error(`Proxy CONNECT rejected: ${res.statusCode}`));
        }
        const tlsSocket = tls.connect({ socket, servername: host, rejectUnauthorized: true }, () => {
          sendHttps(
            { createConnection: () => tlsSocket, headers: Object.assign({ Host: host }, headers) },
            `${label} request timeout`
          );
        });
        tlsSocket.on('error', reject);
      });
      connectReq.on('error', reject);
      connectReq.on('timeout', () => {
        connectReq.destroy();
        reject(new Error('Proxy connect timeout'));
      });
      connectReq.end();
    } else {
      sendHttps({}, `Direct ${label} request timeout`);
    }
  });
}

async function requestMicrosoftTranslate(texts, proxyConfig) {
  const isSingle = typeof texts === 'string';
  const postData = JSON.stringify(isSingle ? [texts] : texts);
  const { json, raw } = await httpsRequestJson({
    host: 'edge.microsoft.com',
    path: '/translate/translatetext?to=zh-Hans',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0'
    },
    body: postData,
    proxyConfig,
    label: 'Microsoft'
  });
  if (Array.isArray(json)) {
    const results = json.map((item) =>
      item && Array.isArray(item.translations) && item.translations[0] ? item.translations[0].text : ''
    );
    return isSingle ? results[0] : results;
  }
  throw new Error(`Microsoft API parse error: ${raw.slice(0, 100)}`);
}

async function requestGoogleTranslate(text, proxyConfig) {
  const { json, raw } = await httpsRequestJson({
    host: 'clients5.google.com',
    path: `/translate_a/t?client=dict-chrome-ex&sl=auto&tl=zh-CN&q=${encodeURIComponent(text)}`,
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    proxyConfig,
    label: 'Google'
  });
  if (Array.isArray(json) && json[0] && typeof json[0][0] === 'string') {
    return json[0][0];
  }
  throw new Error(`Google API parse error: ${raw.slice(0, 100)}`);
}

async function requestMyMemory(text, proxyConfig) {
  const { json, raw } = await httpsRequestJson({
    host: 'api.mymemory.translated.net',
    path: `/get?q=${encodeURIComponent(text)}&langpair=en|zh-CN`,
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    proxyConfig,
    label: 'MyMemory'
  });
  if (
    json &&
    json.responseStatus === 200 &&
    json.responseData &&
    json.responseData.translatedText &&
    isValidTranslationText(json.responseData.translatedText)
  ) {
    return json.responseData.translatedText;
  }
  throw new Error(`MyMemory API error: ${raw.slice(0, 100)}`);
}

const PROTECTED_TERMS = [
  [/GitHub\s*Actions?/gi, 'GitHub Actions'],
  [/Readme/gi, 'README'],
  [/UI\/UX/gi, 'UI/UX'],
  [/Antigravity/gi, 'Antigravity']
];

function applyTermProtection(text) {
  let res = text;
  for (const [re, rep] of PROTECTED_TERMS) {
    res = res.replace(re, rep);
  }
  return res;
}

const inFlight = new Map();

async function translateWithApi(text) {
  if (!text || typeof text !== 'string') return text;
  const raw = text.trim();
  if (!raw || /[\u4e00-\u9fa5\uFFFD]/.test(raw) || !isValidTranslationText(raw)) return raw;
  if (!isRemoteTranslateEnabled()) {
    return raw;
  }

  if (memoryCache[raw]) {
    return memoryCache[raw];
  }

  if (inFlight.has(raw)) {
    return inFlight.get(raw);
  }

  const task = (async () => {
    try {
      const proxy = getProxyConfig();
      let trans = '';

      // 1. 优先尝试微软 Edge 官方翻译接口（直连或走代理均可）
      try {
        trans = await requestMicrosoftTranslate(raw, null);
      } catch (_) {
        if (proxy) {
          try {
            trans = await requestMicrosoftTranslate(raw, proxy);
          } catch (_) {}
        }
      }

      // 2. 若微软翻译未成功，降级尝试 Google 官方专用翻译接口
      if (!trans || trans === raw) {
        try {
          trans = await requestGoogleTranslate(raw, proxy);
        } catch (_) {
          if (proxy) {
            try {
              trans = await requestGoogleTranslate(raw, null);
            } catch (_) {}
          }
        }
      }

      // 3. 若均未成功，降级至 MyMemory
      if (!trans || trans === raw) {
        try {
          trans = await requestMyMemory(raw, proxy);
        } catch (_) {
          if (proxy) {
            try {
              trans = await requestMyMemory(raw, null);
            } catch (_) {}
          }
        }
      }

      if (trans && trans !== raw && isValidTranslationText(trans)) {
        trans = trans.replace(/[。，.]$/, '').trim();
        trans = applyTermProtection(trans);
        trans = formatPangu(trans);
        memoryCache[raw] = trans;
        saveCache();
        return trans;
      }
      return raw;
    } catch (_) {
      return raw;
    } finally {
      inFlight.delete(raw);
    }
  })();

  inFlight.set(raw, task);
  return task;
}

function getCachedTranslation(text) {
  if (!text) return null;
  const trimmed = text.trim();
  return memoryCache[trimmed] || null;
}

function setCachedTranslation(orig, trans) {
  if (!orig || !trans || typeof orig !== 'string' || typeof trans !== 'string') return false;
  const k = orig.trim();
  const v = trans.trim();
  if (!k || !v || /[\u4e00-\u9fa5]/.test(k)) return false;
  if (!isValidTranslationText(k) || !isValidTranslationText(v)) return false;
  if (memoryCache[k] === v) return false;
  memoryCache[k] = v;
  saveCache();
  return true;
}

function setCachedTranslations(entries) {
  if (!entries || typeof entries !== 'object') return 0;
  let updated = 0;
  for (const [orig, trans] of Object.entries(entries)) {
    if (!orig || !trans || typeof orig !== 'string' || typeof trans !== 'string') continue;
    const k = orig.trim();
    const v = trans.trim();
    if (!k || !v || /[\u4e00-\u9fa5]/.test(k)) continue;
    if (!isValidTranslationText(k) || !isValidTranslationText(v)) continue;
    if (memoryCache[k] !== v) {
      memoryCache[k] = v;
      updated++;
    }
  }
  if (updated > 0) saveCache();
  return updated;
}

async function translateBatchWithApi(texts) {
  if (!Array.isArray(texts) || texts.length === 0) return {};
  if (!isRemoteTranslateEnabled()) {
    const directMap = {};
    for (const t of texts) directMap[t] = t;
    return directMap;
  }

  const resultMap = {};
  const toFetch = [];

  for (const raw of texts) {
    if (!raw || typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed || /[\u4e00-\u9fa5\uFFFD]/.test(trimmed) || !isValidTranslationText(trimmed)) continue;
    if (memoryCache[trimmed]) {
      resultMap[trimmed] = memoryCache[trimmed];
    } else if (!toFetch.includes(trimmed)) {
      toFetch.push(trimmed);
    }
  }

  if (toFetch.length === 0) return resultMap;

  // 优先尝试微软批量直连翻译（每次最多 10 条）
  const batchSize = 10;
  for (let i = 0; i < toFetch.length; i += batchSize) {
    const chunk = toFetch.slice(i, i + batchSize);
    let msSuccess = false;
    try {
      const msResults = await requestMicrosoftTranslate(chunk, null);
      if (Array.isArray(msResults) && msResults.length === chunk.length) {
        chunk.forEach((orig, idx) => {
          let line = (msResults[idx] || '').replace(/[。，.]$/, '').trim();
          if (line && line !== orig && isValidTranslationText(line)) {
            line = applyTermProtection(line);
            line = formatPangu(line);
            memoryCache[orig] = line;
            resultMap[orig] = line;
          }
        });
        msSuccess = true;
      }
    } catch (_) {}

    if (!msSuccess) {
      await Promise.all(
        chunk.map(async (item) => {
          const trans = await translateWithApi(item);
          resultMap[item] = trans;
        })
      );
    }
  }

  saveCache();
  return resultMap;
}

module.exports = {
  translateWithApi,
  translateBatchWithApi,
  getCachedTranslation,
  setCachedTranslation,
  setCachedTranslations,
  getCacheMap: () => memoryCache,
  applyTermProtection,
  formatPangu,
  getProxyConfig,
  requestMicrosoftTranslate,
  requestGoogleTranslate,
  isRemoteTranslateEnabled,
  CACHE_FILE
};
