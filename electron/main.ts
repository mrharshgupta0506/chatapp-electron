import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { getUsers, addUser } from './db'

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
}

ipcMain.handle('users:get', () => getUsers())
ipcMain.handle('users:add', (_, name: string) => addUser(name))

app.whenReady().then(createWindow)
