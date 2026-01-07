# @instago/whatsapp

WhatsApp helper backed by local `whatsmeowd` (WhatsMeow-based bridge).

- Version: 1.0.0
- Entry: index.js
- Exports: `configure`, `authStart`, `authQr`, `authStatus`, `authLogout`, `sendText`, `sendMedia`, `sendTemplate`, `on`
- Dependencies: `log@1.0.0`, `sys.http` (HTTP bridge)

## Usage
```js
const wa = require('whatsapp@1.0.0');

wa.configure({ sessionId: 'default' });

// Auth (QR flow)
await wa.authStart({ deviceName: 'hgi-v8' });
const qr = await wa.authQr();
const status = await wa.authStatus();

// Send
await wa.sendText({ to: '+1234567890', text: 'Hello' });

// Events (emits sys.event "whatsapp.message")
wa.on('message', (msg) => {
  console.log('incoming', msg);
});
```

## Notes
- Requires a local `whatsmeowd` service (bind `127.0.0.1`).
- Configure base URL via `whatsmeowd.url` env or `configure({ baseUrl })`.
- `sessionId` separates stored sessions (default: `default`).
- `on(event, handler)` is not supported in this module. Incoming events are emitted by the core listener.
