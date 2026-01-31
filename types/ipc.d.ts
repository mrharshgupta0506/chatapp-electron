import type { User } from '../electron/db'

export interface ElectronAPI {
  getUsers(): Promise<User[]>
  addUser(name: string): Promise<void>
}

declare global {
  interface Window {
    api: ElectronAPI
  }
}
