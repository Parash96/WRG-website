import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { TreeRow } from '../types'

const PANE = 'file-tree'
const COMMAND = 'tree'
const DEFAULT_DEPTH = 3
const MAX_DEPTH = 6
const PER_FOLDER = 40
const MAX_LINES = 300
const MAX_LISTS = 250
const CONCURRENCY = 6
const MAX_NAME = 28
const TICK_MS = 5000
const IGNORED = new Set(['node_modules', '__pycache__', 'venv'])
const EDIT_TOOLS = new Set(['Write', 'Edit', 'NotebookEdit'])

// Change a tag when the stored value's form changes: an earlier version's
// value is then read as the initial instead.
const rowsAtom = atom({ plugin: 'file-tree', key: 'rows' } as const, [], {
  shape: 'rows-1',
})
const titleAtom = atom({ plugin: 'file-tree', key: 'title' } as const, '')
const depthAtom = atom({ plugin: 'file-tree', key: 'depth' } as const, DEFAULT_DEPTH)
const hiddenAtom = atom({ plugin: 'file-tree', key: 'showHidden' } as const, false)
const editedAtom = atom({ plugin: 'file-tree', key: 'edited' } as const, [], {
  shape: 'edited-1',
})

type Dollar = EngineInterface
type Entry = { name: string; path: string; isDir: boolean; canOpen: boolean }
type Node = Entry & { children?: Node[]; more: number }

/** Hidden by default: dotfiles (`.git`, `.venv`, `.DS_Store`, ...) and the ignored names. */
export const isHidden = (name: string): boolean =>
  name.startsWith('.') || IGNORED.has(name)

/** Folders first, then files, each alphabetical (case folded). */
export const byTreeOrder = (a: { name: string; isDir: boolean }, b: { name: string; isDir: boolean }): number =>
  a.isDir !== b.isDir
    ? a.isDir
      ? -1
      : 1
    : a.name.toLowerCase().localeCompare(b.name.toLowerCase()) || a.name.localeCompare(b.name)

const shorten = (name: string): string =>
  name.length > MAX_NAME ? `${name.slice(0, MAX_NAME - 1)}…` : name

const join = (dir: string, name: string): string =>
  dir.endsWith('/') ? `${dir}${name}` : `${dir}/${name}`

/** An absolute, tidied path: relative ones resolve against `cwd`. */
const resolvePath = (cwd: string, path: string): string => {
  const full = path.startsWith('/') ? path : join(cwd, path)
  const parts: string[] = []
  for (const part of full.split('/')) {
    if (part === '' || part === '.') continue
    if (part === '..') parts.pop()
    else parts.push(part)
  }

  return `/${parts.join('/')}`
}

const tilde = (path: string, home: string | undefined): string =>
  home !== undefined && home !== '' && home !== '/' && (path === home || path.startsWith(`${home}/`))
    ? `~${path.slice(home.length)}`
    : path

/** Runs at most `max` of the given tasks at once. */
const limiter = (max: number) => {
  let active = 0
  const waiting: (() => void)[] = []

  return async <T,>(task: () => Promise<T>): Promise<T> => {
    while (active >= max) await new Promise<void>(go => waiting.push(go))
    active += 1
    try {
      return await task()
    } finally {
      active -= 1
      waiting.shift()?.()
    }
  }
}

/** Reads the folder at `root` down to `depth` levels, with bounded listing. */
async function readTree($: Dollar, root: string, depth: number, showHidden: boolean): Promise<Node[]> {
  const run = limiter(CONCURRENCY)
  let lists = 0

  const entriesOf = async (dir: string): Promise<Entry[] | undefined> => {
    if (lists >= MAX_LISTS) return undefined
    lists += 1
    const listed = await run(() => $.fs.list(dir)).catch(() => undefined)
    if (listed === undefined) return undefined
    const kept = listed.filter(one => showHidden || !isHidden(one.name))

    return Promise.all(
      kept.map(async one => {
        const path = join(dir, one.name)
        if (one.kind === 'dir') return { name: one.name, path, isDir: true, canOpen: true }
        if (one.isLink) {
          // A link is shown as what it leads to, and never walked into.
          const to = await run(() => $.fs.stat(path)).catch(() => undefined)
          return { name: one.name, path, isDir: to?.kind === 'dir', canOpen: false }
        }

        return { name: one.name, path, isDir: false, canOpen: false }
      }),
    )
  }

  const walk = async (dir: string, level: number): Promise<Node[] | undefined> => {
    const entries = await entriesOf(dir)
    if (entries === undefined) return undefined
    const sorted = [...entries].sort(byTreeOrder)
    const shown = sorted.slice(0, PER_FOLDER)
    const more = sorted.length - shown.length
    const nodes = await Promise.all(
      shown.map(async (entry): Promise<Node> => {
        const children = entry.canOpen && level < depth ? await walk(entry.path, level + 1) : undefined
        return { ...entry, children, more: 0 }
      }),
    )
    if (more > 0) nodes.push({ name: '', path: '', isDir: false, canOpen: false, more })

    return nodes
  }

  return (await walk(root, 1)) ?? []
}

/** Lays the nodes out as rows with ├─ └─ │ glyphs, capped at MAX_LINES. */
export const layout = (nodes: Node[], edited: ReadonlySet<string>): TreeRow[] => {
  const rows: TreeRow[] = []
  let isCut = false

  const emit = (list: Node[], prefix: string): void => {
    list.forEach((node, index) => {
      if (isCut) return
      if (rows.length >= MAX_LINES) {
        isCut = true
        return
      }
      const isLast = index === list.length - 1
      const branch = `${prefix}${isLast ? '└─ ' : '├─ '}`
      if (node.more > 0) {
        rows.push({ text: `${branch}+${node.more} more`, isDir: false, isEdited: false, isMore: true })
        return
      }
      const isEdited = edited.has(node.path)
      const name = `${shorten(node.name)}${node.isDir ? '/' : ''}${isEdited ? ' ✎' : ''}`
      rows.push({ text: `${branch}${name}`, isDir: node.isDir, isEdited, isMore: false })
      if (node.children !== undefined) emit(node.children, `${prefix}${isLast ? '   ' : '│  '}`)
    })
  }

  emit(nodes, '')
  if (isCut) rows.push({ text: `… cut at ${MAX_LINES} lines`, isDir: false, isEdited: false, isMore: true })

  return rows
}

// Work in flight and a refresh asked for meanwhile: refreshes never overlap.
// Module values, as they hold nothing a drawing reads.
let running: Promise<void> | undefined
let isAskedAgain = false

async function titleFor($: Dollar, cwd: string): Promise<string> {
  const home = await $.env.get('HOME').catch(() => undefined)
  return tilde(cwd, home)
}

async function isOpen($: Dollar): Promise<boolean> {
  return (await $.ui.panes()).some(pane => pane.id === PANE)
}

async function open($: Dollar) {
  const cwd = await $.session.cwd()
  const title = await titleFor($, cwd)
  return $.ui.open({ id: PANE, title })
}

async function rebuild($: Dollar): Promise<void> {
  const cwd = await $.session.cwd()
  const [depth, showHidden, edited, title] = await Promise.all([
    read($, depthAtom),
    read($, hiddenAtom),
    read($, editedAtom),
    titleFor($, cwd),
  ])
  const nodes = await readTree($, cwd, depth, showHidden)
  const rows = layout(nodes, new Set(edited))
  const previous = await read($, titleAtom)
  await update($, rowsAtom, () => rows)
  if (previous !== title) {
    await update($, titleAtom, () => title)
    if (await isOpen($)) await $.ui.open({ id: PANE, title })
  }
}

async function refresh($: Dollar): Promise<void> {
  if (running !== undefined) {
    isAskedAgain = true
    return running
  }
  running = (async () => {
    try {
      do {
        isAskedAgain = false
        await rebuild($)
      } while (isAskedAgain)
    } finally {
      running = undefined
    }
  })()

  return running
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    await $.command.register({
      name: COMMAND,
      description: 'Toggle the file tree pane; /tree depth N (1-6), /tree hidden',
      argumentHint: '[depth N | hidden]',
    })
    // Placed now where the terminal is wide enough; else /tree opens it.
    void open($)
    await refresh($)
    $.clock.every(TICK_MS, async () => {
      if (await isOpen($)) await refresh($)
    })

    return started
  })

  on('classic.CwdChanged', async ($, e, next) => {
    const ran = await next(e)
    await refresh($)

    return ran
  }).catch(($, e, next) => next(e))

  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    const hasRun = ran.deny === undefined && ran.isError !== true
    if (hasRun && EDIT_TOOLS.has(e.tool)) {
      const input = e as { file_path?: unknown; notebook_path?: unknown }
      const path = typeof input.file_path === 'string' ? input.file_path : input.notebook_path
      if (typeof path === 'string' && path !== '') {
        const full = resolvePath(await $.session.cwd(), path)
        await update($, editedAtom, list => (list.includes(full) ? list : [...list, full].slice(-500)))
      }
    }
    if (hasRun && (EDIT_TOOLS.has(e.tool) || e.tool === 'Bash')) await refresh($)

    return ran
  }).catch(($, e, next) => next(e))

  on('command.run', { command: COMMAND }, async ($, e) => {
    const [verb = '', value] = e.args.trim().split(/\s+/)

    if (verb === '') {
      if (await isOpen($)) {
        await $.ui.close({ id: PANE })
        return { text: 'File tree closed.' }
      }
      const opened = await open($)
      await refresh($)
      return { text: opened.isPlaced ? 'File tree opened.' : `File tree waits: ${opened.reason}` }
    }

    if (verb === 'depth') {
      const depth = Number(value)
      if (!Number.isInteger(depth) || depth < 1 || depth > MAX_DEPTH) {
        return { text: `Usage: /tree depth N, N from 1 to ${MAX_DEPTH}.` }
      }
      await update($, depthAtom, () => depth)
      await refresh($)
      return { text: `File tree depth: ${depth}.` }
    }

    if (verb === 'hidden') {
      const showHidden = await update($, hiddenAtom, shown => !shown)
      await refresh($)
      return { text: showHidden ? 'Showing hidden and ignored entries.' : 'Hiding hidden and ignored entries.' }
    }

    return { text: 'Usage: /tree, /tree depth N (1-6), /tree hidden' }
  }).catch(() => ({ text: 'file-tree: the command failed.' }))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const [rows, title] = await Promise.all([read($, rowsAtom), read($, titleAtom)])

    return (
      <Box flexDirection="column">
        <Text bold wrap="truncate-start">
          {title === '' ? 'Files' : title}
        </Text>
        {rows.length === 0 && <Text dimColor>Nothing to show.</Text>}
        {rows.map(row => (
          <Text bold={row.isDir} dimColor={row.isMore} wrap="truncate-end">
            {row.text}
          </Text>
        ))}
      </Box>
    )
  })
}
