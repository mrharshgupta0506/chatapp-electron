import { createSlice } from '@reduxjs/toolkit'
import type { WsState } from '../../../types/ipc'

const initialState = { wsState: 'offline' as WsState }

const connectionSlice = createSlice({
  name: 'connection',
  initialState,
  reducers: {
    setWsState(state, action: { payload: WsState }) {
      state.wsState = action.payload
    }
  }
})

export const { setWsState } = connectionSlice.actions
export default connectionSlice.reducer
