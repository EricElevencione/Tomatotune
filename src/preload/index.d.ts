import { ElectronAPI } from '@electron-toolkit/preload'
import type { tracks, tasks } from '../main/db/schema'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      importTracks: () => Promise<void>
      removeTrack: (id: number) => Promise<void>
      getTracks: () => Promise<(typeof tracks.$inferSelect)[]>
      listTasks: () => Promise<(typeof tasks.$inferSelect)[]>
      addTask: () => (title: string) => Promise<typeof tasks.$inferSelect>
      toggleTask: () => (id: number) => Promise<typeof tasks.$inferSelect>
      clearFinished: () => Promise<void>
    }
  }
}
