import { FixedSizeList as List } from 'react-window'
import type { Chat } from '../../../types/ipc'

type Props = {
  chats: Chat[]
  total: number
  selectedChatId: string | null
  onSelectChat: (chatId: string) => void
  onLoadMore: () => void
  loadingMore: boolean
}

const ROW_HEIGHT = 56

function ChatRow({
  chat,
  selected,
  onSelect
}: {
  chat: Chat
  selected: boolean
  onSelect: () => void
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      style={{
        height: ROW_HEIGHT - 1,
        padding: '8px 12px',
        borderBottom: '1px solid #eee',
        cursor: 'pointer',
        backgroundColor: selected ? '#e0e0e0' : 'transparent',
          display: 'flex',
        flexDirection: 'column',
          justifyContent: 'center'
      }}
    >
      <div style={{ fontWeight: selected ? 600 : 400 }}>{chat.title}</div>
      <div style={{ fontSize: 12, color: '#666' }}>
        {chat.unreadCount > 0 ? `(${chat.unreadCount} unread)` : ''}
      </div>
    </div>
  )
}

export default function ChatList({
  chats,
  total,
  selectedChatId,
  onSelectChat,
  onLoadMore,
  loadingMore
}: Props) {
  const hasMore = chats.length < total
  const itemCount = hasMore ? chats.length + 1 : chats.length
  // const totalPages = Math.ceil(total / 50)

  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    if (index === chats.length) {
      return (
        <div style={style}>
          <div
            style={{
              height: ROW_HEIGHT - 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderBottom: '1px solid #eee'
            }}
          >
            <button type="button" onClick={onLoadMore} disabled={loadingMore}>
              {loadingMore ? 'Loading...' : 'Load more chats'}
            </button>
          </div>
        </div>
      )
    }
    const chat = chats[index]
    return (
      <div style={style}>
        <ChatRow
          chat={chat}
          selected={chat.id === selectedChatId}
          onSelect={() => onSelectChat(chat.id)}
        />
      </div>
    )
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: 8, borderBottom: '1px solid #ccc', fontWeight: 600 }}>
        Chats ({chats.length} of {total})
      </div>
      <List
        height={400}
        itemCount={itemCount}
        itemSize={ROW_HEIGHT}
        width="100%"
        itemKey={(index) => (index === chats.length ? 'load-more' : chats[index].id)}
      >
        {Row}
      </List>
    </div>
  )
}
