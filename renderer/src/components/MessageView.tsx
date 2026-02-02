import type { Message } from '../../../types/ipc'

type Props = {
  chatTitle: string
  messages: Message[]
  searchResults: Message[] | null
  searchQuery: string
  hasMore: boolean
  onSearchChange: (q: string) => void
  onSearch: () => void
  onLoadOlder: () => void
  loadingOlder: boolean
}

export default function MessageView({
  chatTitle,
  messages,
  searchResults,
  searchQuery,
  hasMore,
  onSearchChange,
  onSearch,
  onLoadOlder,
  loadingOlder
}: Props) {
  const displayList = searchResults !== null ? searchResults : messages

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', borderLeft: '1px solid #ccc' }}>
        <div style={{ padding: 8, borderBottom: '1px solid #ccc', fontWeight: 600 }}>
        {chatTitle}
      </div>
      <div style={{ padding: 8, borderBottom: '1px solid #eee', display: 'flex', gap: 8 }}>
        <input
          type="text"
          placeholder="Search in this chat"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSearch()}
          style={{ flex: 1 }}
        />
        <button type="button" onClick={onSearch}>
          Search
        </button>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {searchResults !== null && (
          <div style={{ fontSize: 12, color: '#666' }}>
            {searchResults.length} results
          </div>
        )}
        {displayList.length === 0 && (
          <div style={{ color: '#666' }}>No messages</div>
        )}
        {displayList.map((m) => (
          <div key={m.id} style={{ padding: '4px 0', borderBottom: '1px solid #f0f0f0' }}>
            <span style={{ fontWeight: 600, marginRight: 8 }}>{m.sender}</span>
            <span style={{ fontSize: 12, color: '#666' }}>
              {new Date(m.ts).toLocaleString()}
            </span>
            <div>{m.body}</div>
          </div>
        ))}
        {searchResults === null && hasMore && (
          <div style={{ padding: 8 }}>
            <button type="button" onClick={onLoadOlder} disabled={loadingOlder}>
              {loadingOlder ? 'Loading...' : 'Load older messages'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
