"use client";

import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { selectTaskState } from "../store/selectors";
import { taskActions } from "../store/taskSlice";
import { sortDirectionOptions, sortFieldOptions, taskStatusOptions, taskTypeOptions } from "@/app/lib/constants";

export function TaskFilters() {
  const dispatch = useAppDispatch();
  const taskState = useAppSelector(selectTaskState);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Filters</p>
      <h2 className="mt-1 text-lg font-semibold text-slate-950">Search, narrow, and sort tasks</h2>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-slate-700">Search</span>
          <input
            value={taskState.filters.search}
            onChange={(event) => dispatch(taskActions.setSearch(event.target.value))}
            placeholder="Search by title, status, assignee, or id"
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium text-slate-700">Task type</span>
            <select
              value={taskState.filters.type}
              onChange={(event) =>
                dispatch(taskActions.setTypeFilter(event.target.value as typeof taskState.filters.type))
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
            >
              {taskTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium text-slate-700">Status</span>
            <select
              value={taskState.filters.status}
              onChange={(event) =>
                dispatch(taskActions.setStatusFilter(event.target.value as typeof taskState.filters.status))
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
            >
              {taskStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium text-slate-700">Sort by</span>
            <select
              value={taskState.filters.sortBy}
              onChange={(event) =>
                dispatch(taskActions.setSortBy(event.target.value as typeof taskState.filters.sortBy))
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
            >
              {sortFieldOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium text-slate-700">Sort order</span>
            <select
              value={taskState.filters.sortOrder}
              onChange={(event) =>
                dispatch(taskActions.setSortOrder(event.target.value as typeof taskState.filters.sortOrder))
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
            >
              {sortDirectionOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </section>
  );
}
