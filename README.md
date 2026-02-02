# Secure Messenger Desktop

Electron + React + TypeScript chat app with SQLite and a local WebSocket sync simulator.

## Run

```bash
npm install
cd renderer && npm install && cd ..
npm run dev
```

Click **Seed database** once, then pick a chat. Use **Simulate connection drop** to test reconnect.

## Build

```bash
npm run build:electron
cd renderer && npm run build
```

Right now the app loads the Vite dev server URL. To ship you’d point Electron at the built renderer (e.g. `loadFile` on `renderer/dist/index.html`).

## Layout

- **Main:** SQLite (`electron/db`), WebSocket server + client (`wsServer`, `wsClient`), IPC. DB and WS live in main only.
- **Preload:** Exposes `window.api` (chats, messages, search, seed, ws state/sync) via `contextBridge`.
- **Renderer:** Redux (connection, chats, messages), virtualized chat list (react-window), message view with search and “load older”.

Sync: server broadcasts a fake message every 1–3s; main’s client writes to SQLite and pushes to renderer. Connection state (connected/reconnecting/offline), heartbeat, exponential backoff. SecurityService is a stub (encrypt/decrypt no-op).

## Not in scope

Encryption, message list virtualization, cross-chat search, production packaging, tests, styling libs. Seed wipes and repopulates DB each time.
