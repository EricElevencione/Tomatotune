import { db } from '../db/index'
import { tasks } from '../db/schema'
import { asc, eq } from 'drizzle-orm'

export function listTasks() {
  return db.select().from(tasks).orderBy(asc(tasks.added_date), asc(tasks.id)).all()
}

export function addTask(title: string) {
  const trimmedTitle = title.trim()
  const maxLength = 50

  if (trimmedTitle === '') {
    throw new Error('Task title is required')
  }

  if (title.length > maxLength) {
    throw new Error(`Task title cannot exceed ${maxLength} characters`)
  }

  return db.insert(tasks).values({ title: trimmedTitle }).returning().get()
}

export function toggleTask(id: number) {
  const task = db.select().from(tasks).where(eq(tasks.id, id)).get()

  if (task === undefined) {
    throw new Error('Task not found')
  }

  return db.update(tasks).set({ done: !task.done }).where(eq(tasks.id, id)).returning().get()
}

export function clearFinished() {
  return db.delete(tasks).where(eq(tasks.done, true)).run()
}
