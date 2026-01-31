import { useEffect, useState } from 'react'

type User = {
  id: number
  name: string
}

export default function App() {
  const [users, setUsers] = useState<User[]>([])
  const [name, setName] = useState('')

  const load = async () => {
    setUsers(await window.api.getUsers())
  }

  useEffect(() => {
    load()
  }, [])

  const add = async () => {
    await window.api.addUser(name)
    setName('')
    load()
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Electron + React + SQLite (TS)</h2>

      <input value={name} onChange={e => setName(e.target.value)} />
      <button onClick={add}>Add</button>

      <ul>
        {users.map(u => (
          <li key={u.id}>{u.name}</li>
        ))}
      </ul>
    </div>
  )
}
