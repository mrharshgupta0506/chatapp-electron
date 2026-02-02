import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

const dbPath = path.join(app.getPath('userData'), 'app.db')

export const db = new Database(dbPath)

db.prepare(`
  CREATE TABLE IF NOT EXISTS chats (
    id TEXT PRIMARY KEY,
    title TEXT,
    lastMessageAt INTEGER,
    unreadCount INTEGER
  )
`).run()

db.prepare(`
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    chatId TEXT,
    ts INTEGER,
    sender TEXT,
    body TEXT,
    FOREIGN KEY (chatId) REFERENCES chats(id)
  )
`).run()

db.prepare(`CREATE INDEX IF NOT EXISTS idx_messages_chat_ts ON messages(chatId, ts DESC)`).run()
db.prepare(`CREATE INDEX IF NOT EXISTS idx_chats_last_message ON chats(lastMessageAt DESC)`).run()
db.prepare(`CREATE INDEX IF NOT EXISTS idx_messages_chat_body ON messages(chatId)`).run()

export type Chat = {
  id: string
  title: string
  lastMessageAt: number
  unreadCount: number
}

export type Message = {
  id: string
  chatId: string
  ts: number
  sender: string
  body: string
}

const SENDERS = ['Alice', 'Bob', 'Carol', 'Dave', 'Eve']

function randomId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

export function seed(): void {
  const chatCount = db.prepare('SELECT COUNT(*) as c FROM chats').get() as { c: number }
  if (chatCount.c >= 200) return

  db.exec('DELETE FROM messages')
  db.exec('DELETE FROM chats')

  const chatIds: string[] = []
  for (let i = 0; i < 200; i++) {
    const id = `chat-${i}`
    chatIds.push(id)
    db.prepare(
      'INSERT INTO chats (id, title, lastMessageAt, unreadCount) VALUES (?, ?, ?, ?)'
    ).run(id, `Chat ${i + 1}`, 0, 0)
  }

  let totalMessages = 0
  const target = 20000
  // could add more senders later
  while (totalMessages < target) {
    const chatId = chatIds[Math.floor(Math.random() * chatIds.length)]
    const ts = Date.now() - Math.floor(Math.random() * 365 * 24 * 60 * 60 * 1000)
    const sender = SENDERS[Math.floor(Math.random() * SENDERS.length)]
    const body = `Message ${totalMessages + 1}`
    const id = `msg-${randomId()}`
    db.prepare(
      'INSERT INTO messages (id, chatId, ts, sender, body) VALUES (?, ?, ?, ?, ?)'
    ).run(id, chatId, ts, sender, body)
    totalMessages++
  }

  db.prepare(`
    UPDATE chats SET lastMessageAt = (SELECT MAX(ts) FROM messages WHERE messages.chatId = chats.id)
  `).run()
}

export function getChatsPage(offset: number, limit: number): Chat[] {
  return db.prepare(
    'SELECT id, title, lastMessageAt, unreadCount FROM chats ORDER BY lastMessageAt DESC LIMIT ? OFFSET ?'
    ).all(limit, offset) as Chat[]
}

export function getChatsTotal(): number {
  const row = db.prepare('SELECT COUNT(*) as c FROM chats').get() as { c: number }
  return row.c
}

export function getMessagesPage(chatId: string, beforeTs: number | null, limit: number): Message[] {
  if (beforeTs == null) {
    return db.prepare(
      'SELECT id, chatId, ts, sender, body FROM messages WHERE chatId = ? ORDER BY ts DESC LIMIT ?'
    ).all(chatId, limit) as Message[]
  }
  return db.prepare(
    'SELECT id, chatId, ts, sender, body FROM messages WHERE chatId = ? AND ts < ? ORDER BY ts DESC LIMIT ?'
  ).all(chatId, beforeTs, limit) as Message[]
}

export function searchMessages(chatId: string, substring: string, limit: number): Message[] {
  return db.prepare(
    'SELECT id, chatId, ts, sender, body FROM messages WHERE chatId = ? AND body LIKE ? ORDER BY ts DESC LIMIT ?'
  ).all(chatId, `%${substring}%`, limit) as Message[]
}

export function insertMessage(data: { id: string; chatId: string; ts: number; sender: string; body: string }): void {
  db.prepare(
    'INSERT INTO messages (id, chatId, ts, sender, body) VALUES (?, ?, ?, ?, ?)'
  ).run(data.id, data.chatId, data.ts, data.sender, data.body)
}

export function updateChatLastMessage(chatId: string, lastMessageAt: number): void {
  db.prepare('UPDATE chats SET lastMessageAt = ? WHERE id = ?').run(lastMessageAt, chatId)
}

export function incrementChatUnread(chatId: string): void {
  db.prepare('UPDATE chats SET unreadCount = unreadCount + 1 WHERE id = ?').run(chatId)
}

export function clearChatUnread(chatId: string): void {
  db.prepare('UPDATE chats SET unreadCount = 0 WHERE id = ?').run(chatId)
}

export function getChatById(chatId: string): Chat | null {
  const row = db.prepare('SELECT id, title, lastMessageAt, unreadCount FROM chats WHERE id = ?').get(chatId)
  return row ? (row as Chat) : null
}

export function getAllChatIds(): string[] {
  const rows = db.prepare('SELECT id FROM chats').all() as { id: string }[]
  return rows.map(r => r.id)
}
