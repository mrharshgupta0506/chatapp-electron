import { contextBridge, ipcRenderer } from 'electron'
import type { User } from './db'

contextBridge.exposeInMainWorld('api', {
  getUsers: (): Promise<User[]> =>
    ipcRenderer.invoke('users:get'),

  addUser: (name: string): Promise<void> =>
    ipcRenderer.invoke('users:add', name)
})
