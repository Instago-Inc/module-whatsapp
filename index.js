// WhatsApp helper backed by local whatsmeowd HTTP daemon.
//
// API (selected):
// - configure({ sessionId?, debug?, baseUrl? })
// - authStart({ sessionId?, deviceName? })
// - authQr({ sessionId? })
// - authStatus({ sessionId? })
// - authLogout({ sessionId? })
// - sendText({ to, text })
// - sendMedia({ to, dataBase64, mimeType, filename?, caption? })
// - sendTemplate({ to, name, languageCode?, components? })
// - on(event, handler) // not supported (events handled by core)

(function () {
  const log = require('log@latest').create('whatsapp');

  const state = {
    sessionId: 'default',
    debug: false,
    baseUrl: null
  };

  function configure(opts) {
    if (!opts || typeof opts !== 'object') return;
    if (opts.sessionId) state.sessionId = String(opts.sessionId);
    if (opts.baseUrl) state.baseUrl = String(opts.baseUrl);
    if (opts.debug === true || opts.debug === '1' || opts.debug === 'true') state.debug = true;
  }

  function getBaseUrl() {
    if (state.baseUrl) return state.baseUrl;
    try {
      const envUrl = sys.env.get('whatsmeowd.url');
      if (envUrl) state.baseUrl = String(envUrl);
    } catch {}
    if (!state.baseUrl) state.baseUrl = 'http://127.0.0.1:3101';
    return state.baseUrl;
  }

  function pickSessionId(sessionId) {
    return sessionId || state.sessionId;
  }

  function buildUrl(path, query) {
    const base = String(getBaseUrl() || '').replace(/\/+$/, '');
    let url = base + path;
    if (query && typeof query === 'object') {
      const parts = [];
      for (const k in query) {
        if (!query[k]) continue;
        parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(query[k])));
      }
      if (parts.length) url += '?' + parts.join('&');
    }
    return url;
  }

  async function httpJson(method, path, query, bodyObj) {
    try {
      const url = buildUrl(path, query);
      const body = bodyObj ? JSON.stringify(bodyObj) : undefined;
      if (state.debug) log.debug('whatsapp.http', { method, url });
      const res = await sys.http.fetch({
        url,
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body
      });
      const text = res && (res.text || '');
      let json;
      try { json = JSON.parse(text); } catch {}
      if (json && json.ok === false) return { ok: false, error: json.error || 'request failed' };
      if (json && json.ok === true) return { ok: true, data: json.data };
      if (res && res.status >= 200 && res.status < 300) return { ok: true, data: json || text };
      return { ok: false, error: (json && json.error) || text || 'request failed' };
    } catch (e) {
      return { ok: false, error: (e && (e.message || e)) || 'unknown' };
    }
  }

  async function authStart({ sessionId, deviceName } = {}) {
    return httpJson('POST', '/v1/auth/start', null, { sessionId: pickSessionId(sessionId), deviceName });
  }

  async function authQr({ sessionId } = {}) {
    return httpJson('GET', '/v1/auth/qr', { sessionId: pickSessionId(sessionId) });
  }

  async function authStatus({ sessionId } = {}) {
    return httpJson('GET', '/v1/auth/status', { sessionId: pickSessionId(sessionId) });
  }

  async function authLogout({ sessionId } = {}) {
    return httpJson('POST', '/v1/auth/logout', null, { sessionId: pickSessionId(sessionId) });
  }

  async function sendText({ to, text, sessionId } = {}) {
    if (!to) return { ok: false, error: 'sendText: missing to' };
    if (!text) return { ok: false, error: 'sendText: missing text' };
    return httpJson('POST', '/v1/send/text', null, { sessionId: pickSessionId(sessionId), to, text });
  }

  async function sendMedia({ to, dataBase64, mimeType, filename, caption, sessionId } = {}) {
    if (!to) return { ok: false, error: 'sendMedia: missing to' };
    if (!dataBase64) return { ok: false, error: 'sendMedia: missing dataBase64' };
    if (!mimeType) return { ok: false, error: 'sendMedia: missing mimeType' };
    return httpJson('POST', '/v1/send/media', null, {
      sessionId: pickSessionId(sessionId),
      to,
      dataBase64,
      mimeType,
      filename,
      caption
    });
  }

  async function sendTemplate({ to, name, languageCode, components, sessionId } = {}) {
    if (!to) return { ok: false, error: 'sendTemplate: missing to' };
    if (!name) return { ok: false, error: 'sendTemplate: missing name' };
    return httpJson('POST', '/v1/send/template', null, {
      sessionId: pickSessionId(sessionId),
      to,
      name,
      languageCode: languageCode || 'en',
      components
    });
  }

  function on(event, handler) {
    return { ok: false, error: 'on: events handled by core listener' };
  }

  module.exports = {
    configure,
    authStart,
    authQr,
    authStatus,
    authLogout,
    sendText,
    sendMedia,
    sendTemplate,
    on
  };
})();
