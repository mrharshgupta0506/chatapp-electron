import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

const dbPath = path.join(app.getPath('userData'), 'app.db')

export const db = new Database(dbPath)

db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  )
`).run()

export type User = {
  id: number
  name: string
}

export const getUsers = (): User[] => {
  return db.prepare('SELECT * FROM users').all() as User[]
}

export const addUser = (name: string): void => {
  db.prepare('INSERT INTO users (name) VALUES (?)').run(name)
}
