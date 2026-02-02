import WebSocket from 'ws'
import { insertMessage, updateChatLastMessage, incrementChatUnread } from './db'
import type { BrowserWindow } from 'electron'

type SyncMessage = { chatId: string; messageId: string; ts: number; sender: string; body: string }

let ws: WebSocket | null = null
let reconnectTimeout: ReturnType<typeof setTimeout> | null = null
let heartbeatInterval: ReturnType<typeof setInterval> | null = null
let backoffMs = 1000
const maxBackoffMs = 30000
const HEARTBEAT_MS = 10000  // 10s

function writeMessageToDb(payload: SyncMessage): void {
  insertMessage({
    id: payload.messageId,
    chatId: payload.chatId,
    ts: payload.ts,
    sender: payload.sender,
    body: payload.body
  })
  updateChatLastMessage(payload.chatId, payload.ts)
  incrementChatUnread(payload.chatId)
}

export function connectWsClient(port: number, win: BrowserWindow | null): void {
  const url = `ws://127.0.0.1:${port}`

  ws = new WebSocket(url)

  ws.on('open', () => {
    backoffMs = 1000
    if (heartbeatInterval) clearInterval(heartbeatInterval)
    heartbeatInterval = setInterval(() => {
      if (ws && ws.readyState === 1) ws.ping()
    }, HEARTBEAT_MS)
    if (win && !win.isDestroyed()) {
      win.webContents.send('ws:state', 'connected')
    }
  })

  ws.on('message', (data: Buffer) => {
    try {
      const payload = JSON.parse(data.toString()) as SyncMessage
      writeMessageToDb(payload)
      if (win && !win.isDestroyed()) {
        win.webContents.send('sync:message', payload)
      }
    } catch {}
  })

  ws.on('close', () => {
    if (heartbeatInterval) {
      clearInterval(heartbeatInterval)
      heartbeatInterval = null
    }
    ws = null
    if (win && !win.isDestroyed()) {
      win.webContents.send('ws:state', 'reconnecting')
    }
    reconnectTimeout = setTimeout(() => {
        connectWsClient(port, win)
      backoffMs = Math.min(backoffMs * 2, maxBackoffMs)
    }, backoffMs)
  })

  ws.on('error', () => {})
}

export function disconnectWsClient(): void {
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout)
    reconnectTimeout = null
  }
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval)
    heartbeatInterval = null
  }
  if (ws) {
    ws.close()
    ws = null
  }
  backoffMs = 1000
}

export function getWsClient(): WebSocket | null {
  return ws
}
