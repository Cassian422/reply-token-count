import { expect, test } from 'claude-code/testing'

const line = (durationMs: number) =>
  ({
    plugin: 'reply-token-count',
    component: 'TurnDuration',
    surface: 'terminal',
    requestId: `line-${durationMs}`,
    props: { word: 'Brewed', durationMs },
  }) as const

const completed = (turnId: string, durationMs: number, output_tokens: number) =>
  ({
    answer: 'ok',
    reason: 'answer',
    isAborted: false,
    turnId,
    durationMs,
    usage: {
      model: 'claude-opus-5-6',
      input_tokens: 5,
      output_tokens,
      cache_read_input_tokens: 99999,
      cache_creation_input_tokens: 777,
    },
  }) as const

test('each line shows the tokens of its own turn', async ($, on) => {
  on('turn.complete', (_, e) => ({ text: e.answer }))
  await $.turn.complete(completed('a', 13619, 2222))
  await $.turn.complete(completed('b', 64100, 1234567))
  await $.turn.complete({ ...completed('c', 13619, 42), agentId: 'subagent' })

  const a = await $.ui.mount(line(13619))
  expect((await a.find({ type: 'Text', text: /tokens/ }))?.text).toEqual(
    expect.stringMatching(
      /^✻ Brewed for 13s · done \d\d:\d\d · ↓ 2 222 tokens$/,
    ),
  )
  await a.unmount()

  const b = await $.ui.mount(line(64100))
  expect((await b.find({ type: 'Text', text: /tokens/ }))?.text).toEqual(
    expect.stringMatching(
      /^✻ Brewed for 1m 4s · done \d\d:\d\d · ↓ 1 234 567 tokens$/,
    ),
  )
  await b.unmount()
})

test('a line with no known turn stays as Claude Code draws it', async ($, on) => {
  on('turn.complete', (_, e) => ({ text: e.answer }))
  await $.turn.complete(completed('a', 13619, 2222))

  const ui = await $.ui.mount(line(60000))
  expect(await ui.find({ type: 'Text', text: /tokens/ })).toBe(undefined)
  await ui.unmount()
})
