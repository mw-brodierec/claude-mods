import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'heads-up-demo',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 8 },
} as const

test('/heads-up shows a sample, then your own text, and Got it clears it', async ($, on) => {
  on('command.register', () => ({ value: { command: 'heads-up' } }))
  on('ui.toast', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const empty = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await empty.find({ type: 'Text', text: /Heads up/ })).toBeUndefined()
  await empty.unmount()

  await $.command.run({ command: 'heads-up', args: '' })
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await band.find({ type: 'Text', text: /Scarborough/ }))?.text).toContain('ref')
  await band.unmount()

  await $.command.run({ command: 'heads-up', args: 'Demir, this is live.' })
  const custom = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect((await custom.find({ type: 'Text', text: /Demir/ }))?.text).toBe('Demir, this is live.')
  await custom.press({ key: 'dismiss' })
  await custom.unmount()

  const gone = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await gone.find({ type: 'Text', text: /Demir/ })).toBeUndefined()
  await gone.unmount()
})
