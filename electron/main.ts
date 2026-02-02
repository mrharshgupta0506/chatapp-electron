import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import {
  seed,
  getChatsPage,
  getChatsTotal,
  getMessagesPage,
  searchMessages,
  clearChatUnread
} from './db'
import { startWsServer, getWsServer, stopWsServer } from './wsServer'
import { connectWsClient, disconnectWsClient, getWsClient } from './wsClient'

const WS_PORT = 8765

let win: BrowserWindow | null = null

const createWindow = () => {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true
    }
  })

  win.loadURL('http://localhost:5173')

  win.webContents.on('did-finish-load', () => {
    connectWsClient(WS_PORT, win)
  })

  win.on('closed', () => {
    win = null
    disconnectWsClient()
  })
}

app.whenReady().then(() => {
  startWsServer(WS_PORT)
  createWindow()
  // todo: maybe load last window bounds
})

app.on('window-all-closed', () => {
  stopWsServer()
  disconnectWsClient()
  app.quit()
})

ipcMain.handle('db:seed', () => {
  seed()
})

ipcMain.handle('chats:getPage', (_, offset: number, limit: number) => {
    return getChatsPage(offset, limit)
})

ipcMain.handle('chats:getTotal', () => {
  return getChatsTotal()
})

ipcMain.handle('messages:getPage', (_, chatId: string, beforeTs: number | null, limit: number) => {
  return getMessagesPage(chatId, beforeTs, limit)
})

ipcMain.handle('messages:search', (_, chatId: string, substring: string, limit: number) => {
  return searchMessages(chatId, substring, limit)
})

ipcMain.handle('chats:clearUnread', (_, chatId: string) => {
  clearChatUnread(chatId)
})

ipcMain.handle('ws:simulateDrop', () => {
  const client = getWsClient()
  if (client) {
    if (win && !win.isDestroyed()) {
      win.webContents.send('ws:state', 'reconnecting')
    }
    client.close()
  }
})
