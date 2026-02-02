import { useEffect } from 'react'
import { useAppDispatch } from '../store/hooks'
import { store } from '../store'
import { setWsState } from '../store/connectionSlice'
import { updateChatFromSync } from '../store/chatsSlice'
import { appendSyncMessage } from '../store/messagesSlice'
import type { SyncMessage } from '../../../types/ipc'

export function useIpcSync() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const unsubWs = window.api.onWsState((state) => {
      dispatch(setWsState(state))
    })

    const unsubSync = window.api.onSyncMessage((payload: SyncMessage) => {
      dispatch(
        updateChatFromSync({
          chatId: payload.chatId,
          lastMessageAt: payload.ts
        })
      )
      const selectedChatId = store.getState().chats.selectedChatId
      // only append if we're viewing this chat
      if (selectedChatId === payload.chatId) {
        dispatch(
          appendSyncMessage({
            id: payload.messageId,
            chatId: payload.chatId,
            ts: payload.ts,
            sender: payload.sender,
            body: payload.body
          })
        )
      }
    })

    return () => {
      unsubWs()
      unsubSync()
    }
  }, [dispatch])
}
