import { ipcMain } from 'electron'
import { importTracks } from './library/import'
import { db } from './db/index'
import { tracks } from './db/schema'
import { eq } from 'drizzle-orm'
import path from 'node:path'
import { app } from 'electron'
import * as fs from 'node:fs'
import { addTask, clearFinished, listTasks, toggleTask } from './task/tasks'

ipcMain.handle('tracks:import', async () => {
  const result = await importTracks()
  return result
})

ipcMain.handle('tracks:list', async () => {
  const list = db.select().from(tracks).all()
  return list
})

ipcMain.handle('tracks:remove', async (_event, id: number) => {
  const rowById = db.select().from(tracks).where(eq(tracks.id, id)).get()

  if (rowById === undefined) {
    return
  }

  db.delete(tracks).where(eq(tracks.id, id)).run()

  // for library folder path
  const dir = path.join(app.getPath('userData'), 'library')
  // with filename
  const filePath = path.join(dir, rowById.file_name)
  // then delete it
  await fs.promises.rm(filePath, { force: true })
})

ipcMain.handle('tasks:add', async (_event, title: string) => {
  const add = await addTask(title)
  return add
})

ipcMain.handle('tasks:clearFinished', async () => {
  const clear = await clearFinished()
  return clear
})

ipcMain.handle('tasks:list', async () => {
  const list = await listTasks()
  return list
})

ipcMain.handle('tasks:toggle', async (_event, id: number) => {
  const toggle = await toggleTask(id)
  return toggle
})
