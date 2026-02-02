import { useEffect, useState } from 'react'
import { Provider } from 'react-redux'
import { store } from './store'
import { useAppDispatch, useAppSelector } from './store/hooks'
import {
  setChats,
  appendChatsPage,
  setPage,
  setSelectedChat,
  PAGE_SIZE
} from './store/chatsSlice'
import {
  setMessages,
  appendOlderMessages,
  setSearchResults,
  setSearchQuery,
  reset
} from './store/messagesSlice'
import { useIpcSync } from './hooks/useIpcSync'
import ConnectionIndicator from './components/ConnectionIndicator'
import ChatList from './components/ChatList'
import MessageView from './components/MessageView'

const MESSAGE_PAGE_SIZE = 50

function AppContent() {
  const dispatch = useAppDispatch()
  const { list: chats, total, page, selectedChatId } = useAppSelector((s) => s.chats)
  const { list: messages, hasMore, searchQuery, searchResults } = useAppSelector((s) => s.messages)
  const wsState = useAppSelector((s) => s.connection.wsState)

  const [chatsLoadingMore, setChatsLoadingMore] = useState(false)
  const [messagesLoadingOlder, setMessagesLoadingOlder] = useState(false)
  const [seedLoading, setSeedLoading] = useState(false)

  useIpcSync()

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const [list, totalCount] = await Promise.all([
        window.api.getChatsPage(0, PAGE_SIZE),
        window.api.getChatsTotal()
      ])
      if (!cancelled) {
        dispatch(setChats({ list, total: totalCount }))
        dispatch(setPage(0))
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [dispatch])

  const handleSelectChat = async (chatId: string) => {
    dispatch(setSelectedChat(chatId))
    dispatch(reset())
    await window.api.clearChatUnread(chatId)
    const list = await window.api.getMessagesPage(chatId, null, MESSAGE_PAGE_SIZE)
      dispatch(
        setMessages({
          list,
        hasMore: list.length === MESSAGE_PAGE_SIZE
        })
      )
  }

  const handleLoadMoreChats = async () => {
    setChatsLoadingMore(true)
    const nextOffset = (page + 1) * PAGE_SIZE
    const list = await window.api.getChatsPage(nextOffset, PAGE_SIZE)
    dispatch(appendChatsPage(list))
    setChatsLoadingMore(false)
  }

  const handleLoadOlderMessages = async () => {
    if (!selectedChatId || messages.length === 0) return
    setMessagesLoadingOlder(true)
    const oldestTs = messages[messages.length - 1].ts
    const list = await window.api.getMessagesPage(
      selectedChatId,
      oldestTs,
      MESSAGE_PAGE_SIZE
    )
    dispatch(
      appendOlderMessages({
        list,
        hasMore: list.length === MESSAGE_PAGE_SIZE
      })
    )
    setMessagesLoadingOlder(false)
  }

  const handleSearch = async () => {
    if (!selectedChatId || !searchQuery.trim()) return
    const results = await window.api.searchMessages(
      selectedChatId,
      searchQuery.trim() ,
      50
    )
    dispatch(setSearchResults(results))
  }

  const handleSeed = async () => {
    setSeedLoading(true)
    await window.api.seed()
    const [list, totalCount] = await Promise.all([
      window.api.getChatsPage(0, PAGE_SIZE),
      window.api.getChatsTotal()
    ])
    dispatch(setChats({ list, total: totalCount }))
    dispatch(setPage(0))
    setSeedLoading(false)
  }

  const selectedChat = selectedChatId ? chats.find((c) => c.id === selectedChatId) : null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <ConnectionIndicator
        wsState={wsState}
        onSimulateDrop={() => window.api.simulateConnectionDrop()}
      />
      <div style={{ padding: 8, borderBottom: '1px solid #ccc' }}>
        <button type="button" onClick={handleSeed} disabled={seedLoading}>
          {seedLoading ? 'Seeding...' : 'Seed database'}
        </button>
      </div>
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
          <div style={{ width: 320, minWidth: 320, borderRight: '1px solid #ccc' }}>
          <ChatList
            chats={chats}
            total={total}
            selectedChatId={selectedChatId}
            onSelectChat={handleSelectChat}
            onLoadMore={handleLoadMoreChats}
            loadingMore={chatsLoadingMore}
          />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          {selectedChat ? (
            <MessageView
              chatTitle={selectedChat.title}
              messages={messages}
              searchResults={searchResults}
              searchQuery={searchQuery}
              hasMore={hasMore}
              onSearchChange={(q) => {
                dispatch(setSearchQuery(q))
                dispatch(setSearchResults(null))
              }}
              onSearch={handleSearch}
              onLoadOlder={handleLoadOlderMessages}
              loadingOlder={messagesLoadingOlder}
            />
          ) : (
            <div style={{ padding: 20, color: '#666' }}>Select a chat</div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  )
}
