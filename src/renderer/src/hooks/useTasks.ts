import { useState, useEffect, useCallback } from 'react'

type Task = Awaited<ReturnType<Window['api']['listTasks']>>[number]

export type Tasks = {
  tasks: Task[]
  loadTasks: () => Promise<void>
  addTask: (title: string) => Promise<void>
  toggleTask: (id: number) => Promise<void>
  clearFinished: () => Promise<void>
}

export function useTasks() {
  const [addTasks, setAddTask] = useState<Task[]>([])
  //   const [taskToggle, setTaskToggle] =

  async function addTask(title: string): Promise<void> {
    const task = await window.api.addTask(title)
    setAddTask([...addTasks, task])
  }

  async function handleToggle(id: number): Promise<void> {
    // get the id of the task
    const updatedTask = await window.api.toggleTask(id)

    // set, sets every prev task as a starting point then we map and if the id is
    // match with updated id use the updated task if not then the prev task
    setAddTask((prevTasks) =>
      prevTasks.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    )
  }

  useEffect(() => {
    let ignore = false
    void window.api.getTracks().then((result) => {
      if (!ignore) {
        setTracks(result)
      }
    })
    return () => {
      ignore = true
    }
  }, [])

  return { addTask, handleToggle }
}
