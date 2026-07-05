"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import {
  selectAllTasks,
  selectFilteredTaskCount,
  selectPageCount,
  selectSelectedTask,
  selectSelectedTaskId,
  selectTaskLoadSummary,
  selectVisibleTasks,
} from "../store/selectors";
import { taskActions } from "../store/taskSlice";
import { TaskFilters } from "./TaskFilters";
import { TaskList } from "./TaskList";
import { TaskDetails } from "./TaskDetails";

function cacheLabel(cacheState: string) {
  switch (cacheState) {
    case "fresh":
      return "cache fresh";
    case "stale":
      return "cache stale";
    case "cached":
      return "cache loaded";
    case "empty":
      return "cache empty";
    default:
      return "cache unknown";
  }
}

export function TaskWorkspace() {
  const dispatch = useAppDispatch();
  const taskSummary = useAppSelector(selectTaskLoadSummary);
  const allTasks = useAppSelector(selectAllTasks);
  const visibleTasks = useAppSelector(selectVisibleTasks);
  const pageCount = useAppSelector(selectPageCount);
  const filteredCount = useAppSelector(selectFilteredTaskCount);
  const selectedTaskId = useAppSelector(selectSelectedTaskId);
  const selectedTask = useAppSelector(selectSelectedTask);

  useEffect(() => {
    if (visibleTasks.length === 0) {
      return;
    }

    const hasSelection = selectedTaskId ? allTasks.some((task) => task.id === selectedTaskId) : false;
    if (!hasSelection) {
      dispatch(taskActions.setSelectedTask(visibleTasks[0].id));
    }
  }, [allTasks, dispatch, selectedTaskId, visibleTasks]);

  useEffect(() => {
    if (taskSummary.page > pageCount) {
      dispatch(taskActions.setPage(pageCount));
    }
  }, [dispatch, pageCount, taskSummary.page]);

  return (
    <section className="space-y-5">
      <header className="rounded-2xl border border-slate-200 bg-white px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Assessment workspace</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950">Tasks, live feed, and summary stream</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          This view keeps the implementation explicit: task loading, live event handling, filtered pagination, and the
          streamed summary are visible without extra visual noise.
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1">loaded {allTasks.length}</span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1">visible {filteredCount}</span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1">pages {pageCount}</span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1">status {taskSummary.status}</span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1">{cacheLabel(taskSummary.cacheState)}</span>
        </div>
      </header>

      <TaskFilters />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(20rem,0.9fr)]">
        <TaskList tasks={visibleTasks} selectedTaskId={selectedTask?.id ?? null} />
        <TaskDetails task={selectedTask ?? null} />
      </div>

      {taskSummary.error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {taskSummary.error}
        </div>
      ) : null}
    </section>
  );
}
