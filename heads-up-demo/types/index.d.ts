export type Note = { text: string; isSample: boolean }

declare module 'claude-code' {
  interface PluginState {
    'heads-up-demo': { note: Note | null; next: number }
  }
}
