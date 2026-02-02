import type { WsState } from '../../../types/ipc'

const LABELS: Record<WsState, string> = {
  offline: 'Offline',
  connected: 'Connected',
  reconnecting: 'Reconnecting'
}

type Props = {
  wsState: WsState
  onSimulateDrop: () => void
}

export default function ConnectionIndicator({ wsState, onSimulateDrop }: Props) {
  return (
    <div style={{ padding: 8, borderBottom: '1px solid #ccc', display: 'flex', gap: 8, alignItems: 'center' }}>
      <span>Connection: {LABELS[wsState]}</span>
      <button type="button" onClick={onSimulateDrop}>
        Simulate connection drop
      </button>
    </div>
  )
}
