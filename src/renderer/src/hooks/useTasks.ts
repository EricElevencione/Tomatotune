import { useState, useEffect } from 'react'

type Task = Awaited<ReturnType<Window['api']['listTasks']>>[number]

export type Tasks = {
  tasks: Task[]
  loadTasks: () => Promise<void>
  addTask: (title: string) => Promise<void>
  toggleTask: (id: number) => Promise<void>
  clearFinished: () => Promise<void>
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])

  useEffect(() => {
    async function loadTasks() {
      const result = await window.api.listTasks()
      setTasks(result)
    }

    loadTasks()
  }, [])

  async function addTask(title: string): Promise<void> {
    const task = await window.api.addTask(title)
    setTasks([...tasks, task])
  }

  async function toggleTask(id: number): Promise<void> {
    // get the id of the task
    const updatedTask = await window.api.toggleTask(id)

    // gets all of the previous task then if the task id is equals to tasks that
    // we get, then update the task done
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    )
  }

  async function clearFinished(): Promise<void> {
    await window.api.clearFinished()

    setTasks((prevTasks) => prevTasks.filter((task) => !task.done))
  }

  return {
    tasks,
    addTask,
    toggleTask,
    clearFinished
  }
}
