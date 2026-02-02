import { createSlice } from '@reduxjs/toolkit'
import type { Message } from '../../../types/ipc'

type MessagesState = {
  list: Message[]
  hasMore: boolean
  searchQuery: string
  searchResults: Message[] | null
}

const initialState: MessagesState = {
  list: [],
  hasMore: true,
  searchQuery: '',
  searchResults: null
}

const messagesSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    setMessages: (state, action: { payload: { list: Message[]; hasMore: boolean } }) => {
      state.list = action.payload.list
      state.hasMore = action.payload.hasMore
    },
    appendOlderMessages: (state, action: { payload: { list: Message[]; hasMore: boolean } }) => {
      state.list = state.list.concat(action.payload.list)
      state.hasMore = action.payload.hasMore
    },
    setSearchResults: (state, action: { payload: Message[] | null }) => {
      state.searchResults = action.payload
    },
    setSearchQuery: (state, action: { payload: string }) => {
      state.searchQuery = action.payload
    },
    appendSyncMessage: (state, action: { payload: Message }) => {
      state.list.unshift(action.payload)
    },
    reset: () => initialState
  }
})

export const {
  setMessages,
  appendOlderMessages,
  setSearchResults,
  setSearchQuery,
  appendSyncMessage,
  reset
} = messagesSlice.actions
export default messagesSlice.reducer
