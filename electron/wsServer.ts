import { WebSocketServer } from 'ws'
import { getAllChatIds } from './db'

let wss: WebSocketServer | null = null
let intervalId: ReturnType<typeof setInterval> | null = null

const SENDERS = ['Alice', 'Bob', 'Carol', 'Dave', 'Eve']

function randomId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

function broadcastNewMessage(): void {
  const chatIds = getAllChatIds()
  if (chatIds.length === 0 || !wss) return

  const chatId = chatIds[Math.floor(Math.random() * chatIds.length)]
  const messageId = randomId()
  const ts = Date.now()
  const sender = SENDERS[Math.floor(Math.random() * SENDERS.length)]
  const body = `Sync message ${ts}`

  const payload = JSON.stringify({ chatId, messageId, ts, sender, body })
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(payload)
  })
}

export function startWsServer(port: number): WebSocketServer {
  wss = new WebSocketServer({ port })

  wss.on('connection', () => {
    if (intervalId) clearInterval(intervalId)
    intervalId = setInterval(() => {
      broadcastNewMessage()
    }, 1000 + Math.floor(Math.random() * 2000))
  })

  wss.on('close', () => {
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
  })

  return wss
}

export function stopWsServer(): void {
  if (intervalId) {
    clearInterval(intervalId)
    intervalId = null
  }
  if (wss) {
    wss.close()
    wss = null
  }
}

export function getWsServer(): WebSocketServer | null {
  return wss
}
