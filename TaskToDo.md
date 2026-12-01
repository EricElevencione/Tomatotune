IPC and preload, in ipc.ts, preload/index.ts, and preload/index.d.ts.

- Use ipcMain.handle in the main process and ipcRenderer.invoke in preload, because these return promises.
- Expose four named actions, and add their types to index.d.ts, or TypeScript will complain that the methods don't exist on window.api.
  Result: window.api.listTasks() works from the renderer.
