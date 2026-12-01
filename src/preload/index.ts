import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  importTracks: () => ipcRenderer.invoke('tracks:import'),

  removeTrack: (id: number) => ipcRenderer.invoke('tracks:remove', id),

  getTracks: () => ipcRenderer.invoke('tracks:list'),

  listTasks: () => ipcRenderer.invoke('tasks:list'),
  addTask: (title: string) => ipcRenderer.invoke('tasks:add', title),
  toggleTask: (id: number) => ipcRenderer.invoke('tasks:toggle', id),
  clearFinished: () => ipcRenderer.invoke('tasks:clearFinished')
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
