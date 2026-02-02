import { contextBridge, ipcRenderer } from 'electron'
import type { Chat, Message, SyncMessage, WsState } from '../types/ipc'

const api = {
  seed: () => ipcRenderer.invoke('db:seed'),
  getChatsPage: (offset: number, limit: number) =>
    ipcRenderer.invoke('chats:getPage', offset, limit) as Promise<Chat[]>,
  getChatsTotal: () => ipcRenderer.invoke('chats:getTotal') as Promise<number>,
  getMessagesPage: (chatId: string, beforeTs: number | null, limit: number) =>
    ipcRenderer.invoke('messages:getPage', chatId, beforeTs, limit) as Promise<Message[]>,
  searchMessages: (chatId: string, substring: string, limit: number) =>
    ipcRenderer.invoke('messages:search', chatId, substring, limit) as Promise<Message[]>,
  clearChatUnread: (chatId: string) => ipcRenderer.invoke('chats:clearUnread', chatId),
  simulateConnectionDrop: () => ipcRenderer.invoke('ws:simulateDrop'),

  onWsState: (cb: (state: WsState) => void) => {
    const handler = (_: unknown, state: WsState) => cb(state)
    ipcRenderer.on('ws:state', handler)
    return () => {
      ipcRenderer.removeListener('ws:state', handler)
    }
  },

  onSyncMessage: (cb: (payload: SyncMessage) => void) => {
    const handler = (_: unknown, payload: SyncMessage) => cb(payload)
    ipcRenderer.on('sync:message', handler)
    return () => {
      ipcRenderer.removeListener('sync:message', handler)
    }
  }
}

contextBridge.exposeInMainWorld('api', api)
