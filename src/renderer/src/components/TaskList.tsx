import React, { useState } from 'react'
import { useTasks } from '../hooks/useTasks'

export default function TaskList(): React.JSX.Element {
  const { tasks, addTask, toggleTask, clearFinished } = useTasks()
  const [isOpen, setIsOpen] = useState(false)
  const [newTask, setNewTask] = useState('')

  function openTask(): void {
    setIsOpen(true)
  }

  async function handleAddTask(): Promise<void> {
    if (newTask.trim() === '') {
      return
    }

    await addTask(newTask)
    setNewTask('')
  }

  const hasFinishedTasks = tasks.some((task) => task.done)

  return (
    <section className="flex h-full flex-col rounded-2xl border border-white/[0.06] bg-[#1e1e24] p-4 min-h-[220px]">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-bold text-white">Task</h2>

        <button
          onClick={openTask}
          title="Add task"
          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#e26d6d]/50 text-[#e26d6d] hover:bg-[#e26d6d]/10 transition"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3 w-3"
          >
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
        </button>
      </div>

      {isOpen && (
        <div className="mb-2">
          <input
            type="text"
            id="new-todo"
            placeholder="New task..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                void handleAddTask()
              } else if (e.key === 'Escape') {
                setNewTask('')
                setIsOpen(false)
              }
            }}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-white placeholder-white/30 outline-none focus:border-[#e26d6d]"
          />
        </div>
      )}

      <ul className="flex-1 space-y-1.5 overflow-y-auto pt-1">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="flex items-center gap-2.5 rounded-lg px-2 py-1 transition hover:bg-white/[0.03]"
          >
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => void toggleTask(task.id)}
              className="h-4 w-4 cursor-pointer accent-[#e26d6d]"
            />
            <span
              className={
                task.done ? 'text-xs line-through text-gray-400' : 'text-xs text-white/80'
              }
            >
              {task.title}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex justify-end">
        <button
          onClick={() => void clearFinished()}
          disabled={!hasFinishedTasks}
          className="text-[11px] font-medium text-white/50 transition hover:text-[#e26d6d] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-white/50"
        >
          Clear finished
        </button>
      </div>
    </section>
  )
}
