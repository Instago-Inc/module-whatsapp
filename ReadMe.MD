# module/whatsapp - V8 module

This module provides a small, workflow-friendly wrapper for sending and authenticating WhatsApp messages through a local bridge. It keeps the API intentionally narrow so workflows can stay compact and predictable.

For more context on the platform hosting this module, see https://instago.ai.

## Technical reference

### Exports
- `configure({ sessionId?, debug?, baseUrl? })`
- `authStart({ sessionId?, deviceName? })`
- `authQr({ sessionId? })`
- `authStatus({ sessionId? })`
- `authLogout({ sessionId? })`
- `sendText({ to, text, sessionId? })`
- `sendMedia({ to, dataBase64, mimeType, filename?, caption?, sessionId? })`
- `sendTemplate({ to, name, languageCode?, components?, sessionId? })`
- `on(event, handler)` (always returns `{ ok: false, error }`; events are handled by the core listener)

### Configuration
- `configure` allows you to set defaults:
  - `sessionId` (default `default`)
  - `baseUrl` (defaults to `http://127.0.0.1:3101` when not set or provided by env)
  - `debug` (`true`, `'1'`, or `'true'` to enable request logging)
- Supported env keys from `env.json`:
  - `whatsmeowd.url`: base URL for the local whatsmeowd service.
  - `whatsapp.sessionId`: session identifier used to separate WhatsApp logins.
  - `whatsapp.deviceName`: device label shown during WhatsApp pairing.

### Usage
```js
const wa = require('whatsapp@latest');

wa.configure({ sessionId: 'default' });

const start = await wa.authStart({ deviceName: 'hgi-v8' });
const qr = await wa.authQr();
const status = await wa.authStatus();
```

### Examples
Send a text message:
```js
const wa = require('whatsapp@latest');

await wa.sendText({ to: '+1234567890', text: 'Hello' });
```

Send media:
```js
const wa = require('whatsapp@latest');

await wa.sendMedia({
  to: '+1234567890',
  dataBase64: '...',
  mimeType: 'image/png',
  filename: 'photo.png',
  caption: 'Preview'
});
```

Send a template message:
```js
const wa = require('whatsapp@latest');

await wa.sendTemplate({
  to: '+1234567890',
  name: 'order_update',
  languageCode: 'en',
  components: []
});
```
