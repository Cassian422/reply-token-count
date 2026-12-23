export type Turn = {
  id: string
  durationMs: number
  tokens: number
  doneAt: string
}

declare module 'claude-code' {
  interface PluginState {
    'reply-token-count': { turns: Shaped<Turn[]> }
  }
}
