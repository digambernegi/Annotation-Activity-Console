"use client";

import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { selectPageCount, selectTaskLoadSummary } from "../store/selectors";
import { taskActions } from "../store/taskSlice";
import type { Task } from "../model/types";

function formatTime(value: number | null) {
  if (value === null) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

function badgeClass(status: string) {
  switch (status) {
    case "done":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "in_progress":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "qa":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "blocked":
      return "bg-rose-100 text-rose-800 border-rose-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function TaskList({ tasks, selectedTaskId }: Readonly<{ tasks: Task[]; selectedTaskId: string | null }>) {
  const dispatch = useAppDispatch();
  const taskState = useAppSelector(selectTaskLoadSummary);
  const pageCount = useAppSelector(selectPageCount);
  const canGoBack = taskState.page > 1;
  const canGoForward = taskState.page < pageCount;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Task list</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-950">Rendered and filtered tasks</h2>
          <p className="text-sm text-slate-500">
            {taskState.status === "loading" ? "Loading tasks..." : "Click a row to inspect details."}
          </p>
        </div>
        <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-500">
          {tasks.length} shown
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            <tr>
              <th className="px-5 py-3">Task</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Annotations</th>
              <th className="px-5 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const isSelected = task.id === selectedTaskId;
              return (
                <tr
                  key={task.id}
                  onClick={() => dispatch(taskActions.setSelectedTask(task.id))}
                  className={["cursor-pointer transition hover:bg-slate-50", isSelected ? "bg-slate-100/80" : ""].join(
                    " ",
                  )}
                >
                  <td className="px-5 py-4 align-top">
                    <div className="font-medium text-slate-950">{task.title}</div>
                    <div className="mt-1 text-xs text-slate-500">{task.id}</div>
                  </td>
                  <td className="px-5 py-4 align-top text-sm capitalize text-slate-700">{task.type}</td>
                  <td className="px-5 py-4 align-top">
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${badgeClass(task.status)}`}>
                      {task.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 align-top text-sm text-slate-700">{task.annotationCount}</td>
                  <td className="px-5 py-4 align-top text-sm text-slate-700">{formatTime(task.updatedAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {tasks.length === 0 ? (
        <div className="border-t border-slate-200 px-5 py-10 text-center text-sm text-slate-500">
          No tasks match the current filters.
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
        <button
          type="button"
          disabled={!canGoBack}
          onClick={() => dispatch(taskActions.setPage(taskState.page - 1))}
          className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Previous
        </button>
        <div className="text-sm text-slate-500">
          Page {taskState.page} of {pageCount}
        </div>
        <button
          type="button"
          disabled={!canGoForward}
          onClick={() => dispatch(taskActions.setPage(taskState.page + 1))}
          className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </section>
  );
}
