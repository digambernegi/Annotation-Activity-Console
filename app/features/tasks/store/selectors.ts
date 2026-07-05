import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/app/store";
import { tasksAdapter } from "./taskSlice";
import type { Task } from "../model/types";

const taskSelectors = tasksAdapter.getSelectors<RootState>((state) => state.tasks);

export const selectTaskState = (state: RootState) => state.tasks;
export const selectAllTasks = taskSelectors.selectAll;
export const selectTaskById = taskSelectors.selectById;
export const selectSelectedTaskId = (state: RootState) => state.tasks.selectedTaskId;
export const selectSelectedTask = createSelector(
  [selectAllTasks, selectSelectedTaskId],
  (tasks, selectedTaskId) => tasks.find((task) => task.id === selectedTaskId) ?? null,
);

function normalizeSearch(value: string) {
  return value.trim().toLowerCase();
}

function compareMaybeNumber(left: number | null, right: number | null, direction: "asc" | "desc") {
  const safeLeft = left ?? Number.NEGATIVE_INFINITY;
  const safeRight = right ?? Number.NEGATIVE_INFINITY;
  return direction === "asc" ? safeLeft - safeRight : safeRight - safeLeft;
}

function sortTasks(tasks: Task[], sortBy: "updatedAt" | "title" | "annotationCount", sortOrder: "asc" | "desc") {
  return [...tasks].sort((left, right) => {
    if (sortBy === "updatedAt") {
      const result = compareMaybeNumber(left.updatedAt, right.updatedAt, sortOrder);
      if (result !== 0) {
        return result;
      }
    } else if (sortBy === "annotationCount") {
      const result =
        sortOrder === "asc"
          ? left.annotationCount - right.annotationCount
          : right.annotationCount - left.annotationCount;
      if (result !== 0) {
        return result;
      }
    } else {
      const result =
        sortOrder === "asc" ? left.title.localeCompare(right.title) : right.title.localeCompare(left.title);
      if (result !== 0) {
        return result;
      }
    }

    return compareMaybeNumber(left.updatedAt, right.updatedAt, "desc");
  });
}

export const selectFilteredSortedTasks = createSelector([selectAllTasks, selectTaskState], (tasks, taskState) => {
  const search = normalizeSearch(taskState.filters.search);

  const filtered = tasks.filter((task) => {
    const matchesSearch =
      search.length === 0 ||
      [task.id, task.title, task.type, task.status, task.assignee?.name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(search);

    const matchesType = taskState.filters.type === "all" || task.type === taskState.filters.type;
    const matchesStatus = taskState.filters.status === "all" || task.status === taskState.filters.status;
    return matchesSearch && matchesType && matchesStatus;
  });

  return sortTasks(filtered, taskState.filters.sortBy, taskState.filters.sortOrder);
});

export const selectVisibleTasks = createSelector([selectFilteredSortedTasks, selectTaskState], (tasks, taskState) => {
  const start = (taskState.page - 1) * taskState.pageSize;
  return tasks.slice(start, start + taskState.pageSize);
});

export const selectFilteredTaskCount = createSelector([selectFilteredSortedTasks], (tasks) => tasks.length);
export const selectPageCount = createSelector(
  [selectFilteredTaskCount, selectTaskState],
  (count, taskState) => Math.max(1, Math.ceil(count / taskState.pageSize)),
);

export const selectTaskLoadSummary = createSelector([selectTaskState], (taskState) => ({
  status: taskState.status,
  error: taskState.error,
  cacheState: taskState.cacheState,
  cacheSavedAt: taskState.cacheSavedAt,
  page: taskState.page,
  pageSize: taskState.pageSize,
  total: taskState.total,
  selectedTaskId: taskState.selectedTaskId,
}));
