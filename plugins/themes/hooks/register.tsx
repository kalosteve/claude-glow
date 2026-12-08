import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SPECS, type Spec } from './specs.ts'

const DEFAULT = 'pine'

async function currentTheme($: EngineInterface): Promise<string> {
  const saved = await $.store.get('current')
  if (saved === 'bordeaux') return 'wine'
  return typeof saved === 'string' ? saved : DEFAULT
}

function sceneName(spec: Spec): string {
  if (spec.backdrop.kind !== 'scene') return spec.id
  const svg = spec.backdrop.svg
  let hash = 0x811c9dc5
  for (let i = 0; i < svg.length; i++) {
    hash = Math.imul(hash ^ svg.charCodeAt(i), 0x01000193)
  }
  return `${spec.id}-${(hash >>> 0).toString(36)}`
}

// A spec as $.theme.set wants it; the `style` half is kept apart so a build that refuses it still gets the colours.
function build(spec: Spec): { base: ThemeSetArgs; look: ThemeSetArgs; problems: string[] } {
  const { theme, problems } = makeColors(spec.makeColors)
  const { light, dark } = spec.bubble ?? {}
  if (light) theme.inputs.light = { ...theme.inputs.light, 'bg-user-message': light.bg, 'text-user-message': light.text }
  if (dark) theme.inputs.dark = { ...theme.inputs.dark, 'bg-user-message': dark.bg, 'text-user-message': dark.text }

  const b = spec.backdrop
  const backdrop: ThemeSetArgs['backdrop'] =
    b.kind === 'scene' ? { scene: sceneName(spec), glass: { blur: 0, opacity: 0 } } // a tinted veil drew vertical bands; glass off left the prompt area a solid band
    : b.kind === 'gradient' ? { gradient: { stops: b.stops, angle: b.angle ?? 160 } }
    : { color: 'surface-0' }

  const base: ThemeSetArgs = { colors: theme, backdrop }
  const look: ThemeSetArgs = spec.bubble
    ? { ...base, style: { UserMessage: { backgroundColor: 'bg-user-message', color: 'text-user-message', radius: 16 } } }
    : base
  return { base, look, problems }
}

const list = () => SPECS.map(s => `${s.id} (${s.name})`).join(', ')

async function apply($: EngineInterface, id: string): Promise<string> {
  if (id === 'off') {
    await $.theme.clear()
    $.ui.invalidate('ui.render')
    return "Themes off: back to the app's own look."
  }
  const spec = SPECS.find(s => s.id === id)
  if (!spec) return `No theme "${id}". Pick one of: ${list()}, or off.`

  const { base, look, problems } = build(spec)
  const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
  if (unpainted !== undefined) return `${spec.name} won't paint: ${unpainted}`

  try {
    await $.theme.set(look)
  } catch (error) {
    $.ui.log(String(error))
    await $.theme.set(base)
  }
  $.ui.invalidate('ui.render')
  return `Theme: ${spec.name}.`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'glow',
      description: `Switch theme: ${SPECS.map(s => s.id).join(', ')}, or off`,
      argumentHint: `[${[...SPECS.map(s => s.id), 'off'].join('|')}]`,
    })
    const message = await apply($, await currentTheme($))
    if (!message.startsWith('Theme')) $.ui.log(`themes: ${message}`)
    return next(e)
  })

  on('command.run', { command: 'glow' }, async ($, e) => {
    const id = e.args.trim().toLowerCase()
    const current = await currentTheme($)
    if (id === '') return { text: `Current: ${current}. Themes: ${list()}, or off. Use /glow <name>.` }

    const message = await apply($, id)
    if (message.startsWith('Theme')) await $.store.set('current', id)
    return { text: message }
  })

  // Desktop right-click menu: one row that steps to the next theme (then off, then the first again).
  // ponytail: one cycling row, not a row per theme; a picker pane if the list grows past a handful.
  on('ui.render', { component: 'ContextMenu' }, async ($, e, next) => {
    if (e.props.link || e.props.selection || e.props.code) return next(e)

    const current = await currentTheme($)
    const ids = [...SPECS.map(s => s.id), 'off']
    const nextId = ids[(ids.indexOf(current) + 1) % ids.length] ?? DEFAULT
    const label = (id: string) => SPECS.find(s => s.id === id)?.name ?? "app's own look"

    const { Button, Text } = $.ui.resolve(e)
    const step = async () => {
      if ((await apply($, nextId)).startsWith('Theme')) await $.store.set('current', nextId)
      $.ui.invalidate('ui.render')
    }
    return (
      <Button key="next-theme" onPress={step}>
        Next theme: {label(nextId)} <Text dimColor>Now: {label(current)}</Text>
      </Button>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.plugin !== $.plugin.name) return next(e)
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const spec = SPECS.find(s => s.backdrop.kind === 'scene' && sceneName(s) === e.props.scene)
    if (!spec || spec.backdrop.kind !== 'scene') return next(e)

    const { Svg } = $.ui.resolve(e)
    return <Svg source={spec.backdrop.svg} alt={`${spec.name} backdrop`} />
  })
}
