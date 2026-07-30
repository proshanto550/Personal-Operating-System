import { useState } from 'react';
import type { TaskPriority, TaskStatus } from '@/modules/tasks';
import {
  useAddSubtask,
  useDeleteSubtask,
  useDeleteTask,
  useTask,
  useToggleSubtask,
  useUpdateTask,
} from '@/modules/tasks';
import clsx from 'clsx';

interface TaskDetailDrawerProps {
  taskId: string | null;
  onClose: () => void;
}

export function TaskDetailDrawer({ taskId, onClose }: TaskDetailDrawerProps) {
  const taskQuery = useTask(taskId);
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const addSubtask = useAddSubtask();
  const toggleSubtask = useToggleSubtask();
  const deleteSubtask = useDeleteSubtask();

  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  if (!taskId || !taskQuery.data) return null;

  const task = taskQuery.data;

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    addSubtask.mutate(
      { taskId: task.id, title: newSubtaskTitle.trim() },
      { onSuccess: () => setNewSubtaskTitle('') },
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white p-6 shadow-2xl dark:bg-slate-900 overflow-y-auto flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Task Details
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              ✕
            </button>
          </div>

          {/* Title */}
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-50">
            {task.title}
          </h2>

          {/* Status & Priority Controls */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Status
              </label>
              <select
                value={task.status}
                onChange={(e) =>
                  updateTask.mutate({
                    id: task.id,
                    payload: { status: e.target.value as TaskStatus },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="backlog">Backlog</option>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="in_review">In Review</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Priority
              </label>
              <select
                value={task.priority}
                onChange={(e) =>
                  updateTask.mutate({
                    id: task.id,
                    payload: { priority: e.target.value as TaskPriority },
                  })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          {/* Description */}
          {task.description ? (
            <div className="mt-4">
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Description
              </h4>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                {task.description}
              </p>
            </div>
          ) : null}

          {/* Labels */}
          {task.labels && task.labels.length > 0 ? (
            <div className="mt-4">
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Labels
              </h4>
              <div className="flex flex-wrap gap-1">
                {task.labels.map((lbl) => (
                  <span
                    key={lbl}
                    className="rounded bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                  >
                    #{lbl}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {/* Subtasks Section */}
          <div className="mt-6">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Subtasks ({task.subtasks?.filter((s) => s.isCompleted).length ?? 0}/
              {task.subtasks?.length ?? 0})
            </h4>

            {/* List */}
            <div className="space-y-2 mb-3">
              {task.subtasks && task.subtasks.length > 0 ? (
                task.subtasks.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <label className="flex items-center gap-2 cursor-pointer flex-1 text-sm">
                      <input
                        type="checkbox"
                        checked={st.isCompleted}
                        onChange={(e) =>
                          toggleSubtask.mutate({
                            taskId: task.id,
                            subtaskId: st.id,
                            isCompleted: e.target.checked,
                          })
                        }
                        className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                      />
                      <span
                        className={clsx(
                          st.isCompleted
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200',
                        )}
                      >
                        {st.title}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        deleteSubtask.mutate({ taskId: task.id, subtaskId: st.id })
                      }
                      className="text-xs text-rose-500 hover:text-rose-700"
                    >
                      ✕
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs italic text-slate-400">No subtasks added yet.</p>
              )}
            </div>

            {/* Add Subtask Form */}
            <form onSubmit={handleAddSubtask} className="flex gap-2">
              <input
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder="Add subtask title..."
                className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={!newSubtaskTitle.trim() || addSubtask.isPending}
                className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-50"
              >
                Add
              </button>
            </form>
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <button
            type="button"
            onClick={() => {
              if (confirm(`Delete task "${task.title}"?`)) {
                deleteTask.mutate(task.id, {
                  onSuccess: onClose,
                });
              }
            }}
            className="rounded-md bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300"
          >
            Delete Task
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
