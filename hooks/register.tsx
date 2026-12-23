import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Turn } from '../types'

const turns = atom({ plugin: 'reply-token-count', key: 'turns' } as const, [], {
  shape: 'turns-1',
})

// The line does not carry its turn's id, only a duration, so the turn is found
// by the closest duration. Past this gap, no count is better than a wrong one.
const MAX_GAP_MS = 1000

function findTurn(list: readonly Turn[], ms: number): Turn | undefined {
  let best: Turn | undefined
  for (const turn of list) {
    const gap = Math.abs(turn.durationMs - ms)
    if (gap > MAX_GAP_MS) continue
    // On a tie, the most recent turn wins.
    if (!best || gap <= Math.abs(best.durationMs - ms)) best = turn
  }

  return best
}

// 12345 -> "12 345"
const formatCount = (n: number) =>
  String(n).replace(/\B(?=(\d{3})+$)/g, ' ')

// 64000 -> "1m 4s", as Claude Code writes it
function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (h > 0) return `${h}h ${m}m ${s % 60}s`

  return m > 0 ? `${m}m ${s % 60}s` : `${s}s`
}

function formatTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')

  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export const register: Register = on => {
  on('turn.complete', async ($, e, next) => {
    // Subagents end turns of their own, which have no line on screen.
    if (e.agentId === undefined && e.usage) {
      const turn: Turn = {
        id: e.turnId,
        durationMs: e.durationMs,
        tokens: e.usage.output_tokens,
        doneAt: formatTime(new Date()),
      }
      await update($, turns, list =>
        [...list.filter(t => t.id !== turn.id), turn].slice(-500),
      )
    }

    return next(e)
  })

  // Claude Code's own line fills the whole width and would push the count to
  // the right edge, so the line is drawn again in full.
  on('ui.render', { component: 'TurnDuration' }, async ($, e, next) => {
    const { word, durationMs, waitingFor } = e.props
    const turn = findTurn(await read($, turns), durationMs)
    if (!turn || waitingFor) return next(e)

    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box marginTop={1}>
        <Text dimColor>
          ✻ {word} for {formatDuration(durationMs)} · done {turn.doneAt} · ↓{' '}
          {formatCount(turn.tokens)} tokens
        </Text>
      </Box>
    )
  })
}
