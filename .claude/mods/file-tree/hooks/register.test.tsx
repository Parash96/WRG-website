import { expect, mock, test } from 'claude-code/testing'
import type { Engine, TestBody } from 'claude-code/testing'
import type { FsEntry } from 'claude-code'

const PANE = {
  plugin: 'file-tree',
  component: 'Pane',
  requestId: 'file-tree',
  props: {
    title: '~/proj',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const HOME = '/home/me'
const CWD = '/home/me/proj'

const file = (name: string): FsEntry => ({ name, kind: 'file', size: 1, mtimeMs: 1, isLink: false })
const dir = (name: string): FsEntry => ({ name, kind: 'dir', size: 0, mtimeMs: 0, isLink: false })

/** A small project, plus a folder of 45 files to show the per-folder cap. */
const tree = (): Record<string, FsEntry[]> => ({
  [CWD]: [
    file('zeta.txt'),
    dir('src'),
    file('Alpha.md'),
    dir('big'),
    dir('.git'),
    dir('node_modules'),
    dir('__pycache__'),
    dir('.venv'),
    dir('venv'),
    file('.DS_Store'),
    file('.env'),
    dir('docs'),
    file('a-very-long-file-name-that-goes-on-and-on.txt'),
  ],
  [`${CWD}/src`]: [file('main.ts'), dir('lib')],
  [`${CWD}/src/lib`]: [dir('deep'), file('util.ts')],
  [`${CWD}/src/lib/deep`]: [file('below-depth.ts')],
  [`${CWD}/docs`]: [],
  [`${CWD}/big`]: Array.from({ length: 45 }, (_, i) => file(`f${String(i).padStart(2, '0')}.txt`)),
  [`${CWD}/.git`]: [file('HEAD')],
  [`${CWD}/node_modules`]: [dir('left-pad')],
  [`${CWD}/node_modules/left-pad`]: [],
  [`${CWD}/__pycache__`]: [],
  [`${CWD}/.venv`]: [],
  [`${CWD}/venv`]: [],
})

type On = Parameters<TestBody>[1]

/** The person typing `/tree <args>` at the prompt. */
const tree$ = ($: Engine, args: string) =>
  $.command.run({
    command: 'tree',
    args,
    origin: { kind: 'composer' },
    presentation: { isFullscreen: true, columns: 160 },
  })

/** The engine beneath the mod: a session in CWD, a file system, panes. */
const engine = (on: On, files = tree()) => {
  const panes = new Map<string, string>()
  on('command.register', () => ({ value: { command: 'tree' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  const clock = mock.clock(on)
  mock.env(on, { HOME })
  on('fs.list', (_, e) => {
    const listed = files[e.path]
    if (listed === undefined) throw new Error(`ENOENT ${e.path}`)
    return { value: listed }
  })
  on('fs.stat', () => ({ value: { kind: 'file', size: 0, mtimeMs: 0, isLink: false, version: 1 } }))
  on('ui.open', (_, e) => {
    panes.set(e.id, e.title ?? e.id)
    return { value: { isPlaced: true } }
  })
  on('ui.close', (_, e) => {
    panes.delete(e.id)
    return { value: undefined }
  })
  on('ui.panes', () => ({
    value: [...panes].map(([id, title]) => ({ id, title, isShown: true, isFocused: false, isPlaced: true })),
  }))
  on('tool.call', () => ({ result: {} }))

  return { panes, files, clock }
}

const start = ($: Engine) =>
  $.session.start({ cwd: CWD, surface: 'terminal', isInteractive: true })

const lines = async ($: Engine, surface: 'terminal' | 'desktop' = 'terminal') => {
  const ui = await $.ui.mount({ ...PANE, surface })
  const texts = (await ui.findAll({ type: 'Text' })).map(one => one.text)
  await ui.unmount()
  return texts
}

test('tree order: folders first, then files, alphabetical, with glyphs and ~ title', async ($, on) => {
  engine(on)
  await start($)

  for (const surface of ['terminal', 'desktop'] as const) {
    const texts = await lines($, surface)
    expect(texts[0]).toBe('~/proj')
    expect(texts.slice(1, 5)).toEqual(['├─ big/', '│  ├─ f00.txt', '│  ├─ f01.txt', '│  ├─ f02.txt'])
    const top = texts.filter(t => /^[├└]─ /.test(t ?? ''))
    expect(top).toEqual([
      '├─ big/',
      '├─ docs/',
      '├─ src/',
      '├─ a-very-long-file-name-that-…',
      '├─ Alpha.md',
      '└─ zeta.txt',
    ])
    expect(texts).toContain('│  ├─ lib/')
    expect(texts).toContain('│  │  ├─ deep/')
    expect(texts).toContain('│  │  └─ util.ts')
    expect(texts).toContain('│  └─ main.ts')
    // Depth 3 by default: deep/ is drawn but not opened.
    expect(texts.some(t => (t ?? '').includes('below-depth.ts'))).toBe(false)
  }
})

test('ignores: dotfiles and ignored folders are hidden by default', async ($, on) => {
  engine(on)
  await start($)
  const texts = (await lines($)).join('\n')

  for (const name of ['.git', 'node_modules', '__pycache__', '.venv', 'venv/', '.DS_Store', '.env']) {
    expect(texts.includes(name)).toBe(false)
  }
})

test('caps: 40 entries per folder then +N more, and about 300 lines in all', async ($, on) => {
  const files = tree()
  // A wide tree: 20 folders of 40 files each would be 820 lines.
  files[CWD] = Array.from({ length: 20 }, (_, i) => dir(`d${String(i).padStart(2, '0')}`))
  for (let i = 0; i < 20; i += 1) {
    files[`${CWD}/d${String(i).padStart(2, '0')}`] = Array.from({ length: 40 }, (_, j) => file(`x${j}.txt`))
  }
  files[`${CWD}/d00`] = Array.from({ length: 45 }, (_, j) => file(`y${String(j).padStart(2, '0')}.txt`))
  engine(on, files)
  await start($)
  const texts = await lines($)

  expect(texts).toContain('│  ├─ y39.txt')
  expect(texts).toContain('│  └─ +5 more')
  expect(texts.some(t => (t ?? '').includes('y40.txt'))).toBe(false)
  // Title, 300 rows, and the cut notice.
  expect(texts.length).toBe(302)
  expect(texts[texts.length - 1]).toBe('… cut at 300 lines')
})

test('/tree toggles the pane', async ($, on) => {
  const { panes } = engine(on)
  await start($)
  expect(panes.has('file-tree')).toBe(true)

  const closed = await tree$($, '')
  expect(closed.text).toBe('File tree closed.')
  expect(panes.has('file-tree')).toBe(false)

  const opened = await tree$($, '')
  expect(opened.text).toBe('File tree opened.')
  expect(panes.get('file-tree')).toBe('~/proj')
})

test('/tree depth N sets the depth, 1 to 6', async ($, on) => {
  engine(on)
  await start($)

  const one = await tree$($, 'depth 1')
  expect(one.text).toBe('File tree depth: 1.')
  let texts = await lines($)
  expect(texts.some(t => (t ?? '').includes('main.ts'))).toBe(false)
  expect(texts).toContain('├─ src/')

  await tree$($, 'depth 4')
  texts = await lines($)
  expect(texts).toContain('│  │  │  └─ below-depth.ts')

  const bad = await tree$($, 'depth 9')
  expect(bad.text).toBe('Usage: /tree depth N, N from 1 to 6.')
})

test('/tree hidden toggles hidden and ignored entries', async ($, on) => {
  engine(on)
  await start($)

  const shown = await tree$($, 'hidden')
  expect(shown.text).toBe('Showing hidden and ignored entries.')
  let texts = await lines($)
  expect(texts).toContain('├─ .git/')
  expect(texts).toContain('├─ node_modules/')
  expect(texts).toContain('├─ .DS_Store')

  const hidden = await tree$($, 'hidden')
  expect(hidden.text).toBe('Hiding hidden and ignored entries.')
  texts = await lines($)
  expect(texts.some(t => (t ?? '').includes('.git'))).toBe(false)
})

test('a file Claude edits is marked ✎', async ($, on) => {
  engine(on)
  await start($)
  expect((await lines($)).some(t => (t ?? '').includes('✎'))).toBe(false)

  await $.tool.call({ tool: 'Edit', file_path: `${CWD}/src/main.ts`, old_string: 'a', new_string: 'b' })
  await $.tool.call({ tool: 'Write', file_path: 'zeta.txt', content: 'z' })
  const texts = await lines($)

  expect(texts).toContain('│  └─ main.ts ✎')
  expect(texts).toContain('└─ zeta.txt ✎')
  expect(texts).toContain('├─ Alpha.md')
})

test('the timer refreshes the tree every 5 seconds', async ($, on) => {
  const { files, clock } = engine(on)
  await start($)
  files[CWD] = [...(files[CWD] ?? []), file('new.txt')]
  expect((await lines($)).some(t => (t ?? '').includes('new.txt'))).toBe(false)

  await clock.advance(5000)
  expect(await lines($)).toContain('├─ new.txt')
})
