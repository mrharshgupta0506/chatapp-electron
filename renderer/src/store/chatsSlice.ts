import { createSlice } from '@reduxjs/toolkit'
import type { Chat } from '../../../types/ipc'

type ChatsState = {
  list: Chat[]
  total: number
  page: number
  pageSize: number
  selectedChatId: string | null
}

const PAGE_SIZE = 50

const initialState: ChatsState = {
  list: [],
  total: 0,
  page: 0,
  pageSize: PAGE_SIZE,
  selectedChatId: null
}

const chatsSlice = createSlice({
  name: 'chats',
  initialState,
  reducers: {
    setChats: (state, action: { payload: { list: Chat[]; total: number } }) => {
      state.list = action.payload.list
      state.total = action.payload.total
    },
    appendChatsPage: (state, action: { payload: Chat[] }) => {
      state.list.push(...action.payload)
        state.page = state.page + 1
    },
    // setPage: (state, action) => { state.page = action.payload },
    setPage: (state, action: { payload: number }) => {
      state.page = action.payload
    },
    setSelectedChat: (state, action: { payload: string | null }) => {
      state.selectedChatId = action.payload
    },
    updateChatFromSync: (state, action: { payload: { chatId: string; lastMessageAt: number } }) => {
      const { chatId, lastMessageAt } = action.payload
      const chat = state.list.find((c) => c.id === chatId)
      if (chat) {
        chat.lastMessageAt = lastMessageAt
        chat.unreadCount += 1
      }
      state.list = [...state.list.sort((a, b) => b.lastMessageAt - a.lastMessageAt)]
    }
  }
})

export const { setChats, appendChatsPage, setPage, setSelectedChat, updateChatFromSync } = chatsSlice.actions
export { PAGE_SIZE }
export default chatsSlice.reducer
