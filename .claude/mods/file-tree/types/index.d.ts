/** One drawn row of the tree. */
export type TreeRow = { text: string; isDir: boolean; isEdited: boolean; isMore: boolean }

declare module 'claude-code' {
  interface PluginState {
    'file-tree': {
      /** The tree as drawn, rebuilt on each refresh. */
      rows: Shaped<TreeRow[]>
      /** The working directory the rows were read from, home shown as ~. */
      title: string
      /** How many folder levels deep the tree goes (1-6). */
      depth: number
      /** Whether dotfiles and ignored folders are shown. */
      showHidden: boolean
      /** Absolute paths Claude wrote or edited this session. */
      edited: Shaped<string[]>
    }
  }
}
