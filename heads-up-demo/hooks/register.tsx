import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Note } from '../types'

// Made-up notes in the style of the built-in Heads up: nothing real goes on screen.
const SAMPLES = [
  "Thursday's Scarborough game day has one ref booked for two courts. Book a second ref before 6 PM or Court 2 tips off late.",
  'The DEMO-HOOPS code expires Sunday at midnight, but three live Meta ads still promise it in their copy.',
  'Two Ottawa captains paid twice for the same team. Refund one before the bank batch runs at noon tomorrow.',
]

const note = atom({ plugin: 'heads-up-demo', key: 'note' } as const, null)
const next = atom({ plugin: 'heads-up-demo', key: 'next' } as const, 0)

async function show($: EngineInterface, custom: string) {
  let shown: Note
  if (custom) {
    shown = { text: custom, isSample: false }
  } else {
    const i = (await read($, next)) % SAMPLES.length
    await update($, next, () => i + 1)
    shown = { text: SAMPLES[i]!, isSample: true }
  }
  await update($, note, () => shown)
  $.ui.toast('Heads up', { key: 'heads-up-demo' })
}

export const register: Register = on => {
  on('session.start', async ($, e, nxt) => {
    await $.command.register({
      name: 'heads-up',
      description: 'Show a Heads up band now: a sample note, or /heads-up <your text>',
    })

    return nxt(e)
  })

  on('command.run', { command: 'heads-up' }, async ($, e) => {
    await show($, e.args.trim())

    return { text: 'Heads up shown above the prompt.' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, nxt) => {
    const shown = await read($, note)
    if (shown === null || e.props.hasSurvey) {
      return nxt(e)
    }

    const { Box, Button, Text } = $.ui.resolve(e)

    return (
      <Box borderStyle="round" borderColor="warning" paddingX={1} flexDirection="row" gap={1}>
        <Text color="warning" bold>
          ⚠ Heads up
        </Text>
        <Box flexGrow={1} flexShrink={1}>
          <Text wrap="wrap">{shown.text}</Text>
        </Box>
        {shown.isSample ? (
          <Button key="next" label="Next" onPress={() => show($, '')} />
        ) : null}
        <Button key="dismiss" label="Got it" onPress={() => update($, note, () => null)} />
      </Box>
    )
  })
}
