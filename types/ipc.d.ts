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

export type SyncMessage = {
  chatId: string
  messageId: string
  ts: number
  sender: string
  body: string
}

export type WsState = 'offline' | 'connected' | 'reconnecting'

export interface ElectronAPI {
  seed(): Promise<void>
  getChatsPage(offset: number, limit: number): Promise<Chat[]>
  getChatsTotal(): Promise<number>
  getMessagesPage(chatId: string, beforeTs: number | null, limit: number): Promise<Message[]>
  searchMessages(chatId: string, substring: string, limit: number): Promise<Message[]>
  clearChatUnread(chatId: string): Promise<void>
  simulateConnectionDrop(): Promise<void>
  onWsState(cb: (state: WsState) => void): () => void
  onSyncMessage(cb: (payload: SyncMessage) => void): () => void
}

declare global {
  interface Window {
    api: ElectronAPI
  }
}
